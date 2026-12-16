(() => {
  // site/read-sources.js?v=1
  var formats = ".pdf,.docx,.pptx,.xlsx,.csv,.tsv,.txt,.md,.markdown,.json";
  var utf = new TextDecoder("utf-8", { fatal: true });
  var check = (ok, message2) => {
    if (!ok) throw Error(message2);
  };
  var compact = (s) => String(s ?? "").replace(/\s+/gu, " ").trim();
  var tooLong = "Split this file into smaller parts (up to 1.5 million text characters each).";
  var pdfReady;
  function pdfReader() {
    if (!pdfReady) pdfReady = new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = "./aero-pdf.js?v=1";
      el.onload = () => resolve(globalThis.aeroReadPDF);
      el.onerror = () => {
        pdfReady = null;
        reject(Error("PDF reader unavailable. Check that aero-pdf.js is beside index.html."));
      };
      document.head.append(el);
    });
    return pdfReady;
  }
  async function office(bytes2, type) {
    const view = new DataView(bytes2.buffer, bytes2.byteOffset, bytes2.byteLength);
    const u16 = (i) => view.getUint16(i, true), u32 = (i) => view.getUint32(i, true);
    const bad = "Could not read this Office file. Export an unlocked copy or save its text.";
    let p = bytes2.length - 22;
    while (p >= 0 && p >= bytes2.length - 65557 && u32(p) !== 101010256) p--;
    check(p >= 0 && u32(p) === 101010256, bad);
    const count = u16(p + 10), index2 = /* @__PURE__ */ new Map();
    check(count <= 5e3, bad);
    p = u32(p + 16);
    for (let i = 0; i < count; i++) {
      check(u32(p) === 33639248, bad);
      const n = u16(p + 28), path = utf.decode(bytes2.subarray(p + 46, p + 46 + n));
      index2.set(path, { offset: u32(p + 42), size: u32(p + 20), mode: u16(p + 10), target: u32(p + 24) });
      p += 46 + n + u16(p + 30) + u16(p + 32);
    }
    let budget = 20 * 1024 * 1024;
    async function xml(name) {
      const item = index2.get(name);
      check(item, bad);
      let { offset, size, mode, target } = item;
      check(target <= budget && u32(offset) === 67324752 && [0, 8].includes(mode), bad);
      offset += 30 + u16(offset + 26) + u16(offset + 28);
      check(offset + size <= bytes2.length, bad);
      let stream = new Blob([bytes2.subarray(offset, offset + size)]).stream();
      if (mode === 8) stream = stream.pipeThrough(new DecompressionStream("deflate-raw"));
      const reader = stream.getReader(), pieces = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        budget -= value.length;
        if (budget < 0) {
          await reader.cancel();
          throw Error(tooLong);
        }
        pieces.push(value);
      }
      const text2 = await new Blob(pieces).text();
      check(!/<!DOCTYPE|<!ENTITY/i.test(text2), bad);
      const doc = new DOMParser().parseFromString(text2, "application/xml");
      check(!doc.querySelector("parsererror"), bad);
      return doc;
    }
    const all = (x, t) => Array.from(x.getElementsByTagNameNS("*", t));
    const extract = (node) => all(node, "t").map((t) => t.textContent).join("");
    const ordered = (re) => [...index2.keys()].filter((k) => re.test(k)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    const sections = [];
    if (type === "xlsx") {
      const strings = index2.has("xl/sharedStrings.xml") ? all(await xml("xl/sharedStrings.xml"), "si").map(extract) : [];
      for (const f of ordered(/^xl\/worksheets\/sheet\d+\.xml$/)) {
        const rows2 = all(await xml(f), "row").map((row) => {
          const cells = [];
          for (const cell of all(row, "c")) {
            const alpha = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
            const col = alpha ? [...alpha].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : cells.length;
            check(col < 16384, bad);
            const v = all(cell, "v")[0]?.textContent ?? "";
            const t = cell.getAttribute("t");
            cells[col] = t === "s" ? strings[+v] : t === "inlineStr" ? extract(cell) : v;
          }
          return cells;
        });
        sections.push(...table(rows2, "Sheet " + f.match(/\d+/)[0] + " · "));
      }
    } else {
      const pages2 = type === "docx" ? ["word/document.xml"] : ordered(/^ppt\/slides\/slide\d+\.xml$/);
      for (const name of pages2) {
        const text2 = all(await xml(name), "p").map(extract).filter(Boolean).join("\n");
        if (text2.trim()) sections.push({ label: type === "docx" ? "Document" : "Slide " + name.match(/\d+/)[0], text: text2 });
      }
    }
    return sections;
  }
  function table(rows2, prefix = "") {
    const [keys, ...data] = rows2.filter((r) => r.some((c) => compact(c)));
    if (!keys) return [];
    if (!data.length) return [{ label: prefix + "Row 1", text: keys.join(" ") }];
    const q = keys.findIndex((s) => /^(q|question|prompt|faq)$/i.test(compact(s)));
    const a = keys.findIndex((s) => /^(a|answer|response|reply)$/i.test(compact(s)));
    return data.map((r, i) => {
      const label = prefix + "Row " + (i + 2);
      if (q >= 0 && a >= 0 && r[q] && r[a]) return { label, question: compact(r[q]), text: compact(r[a]) };
      return { label, text: r.map((v, j) => compact(v) ? (compact(keys[j]) || "Column " + (j + 1)) + " = " + compact(v) : "").filter(Boolean).join(" · ") };
    });
  }
  function csv(raw, separator) {
    const rows2 = [];
    let quoted = false, val = "", row = [];
    raw = raw.replace(/\r\n?/g, "\n");
    for (let i = 0; i <= raw.length; i++) {
      const c = raw[i] ?? "\n";
      if (c === '"') {
        if (quoted && raw[i + 1] === '"') {
          val += '"';
          i++;
        } else quoted = !quoted;
      } else if (!quoted && (c === separator || c === "\n")) {
        row.push(val);
        val = "";
        if (c === "\n") {
          rows2.push(row);
          row = [];
          check(rows2.length <= 10001, tooLong);
        }
      } else val += c;
    }
    check(!quoted, "Check for an unclosed quote in the table.");
    return table(rows2);
  }
  function records(data) {
    const rows2 = Array.isArray(data) ? data : [data];
    check(rows2.length <= 1e4, tooLong);
    return rows2.map((obj, i) => {
      const label = "Entry " + (i + 1);
      if (obj && typeof obj === "object") {
        const q = obj.question || obj.prompt || obj.q, a = obj.answer || obj.response || obj.a;
        if (typeof q === "string" && typeof a === "string") return { label, question: q, text: a };
        return { label, text: Object.entries(obj).map(([k, v]) => k + " = " + (typeof v === "string" ? v : JSON.stringify(v))).join(" · ") };
      }
      return { label, text: compact(obj) };
    });
  }
  function normalizeSource(raw) {
    check(raw && typeof raw.title === "string" && raw.title.trim() && Array.isArray(raw.sections), "Missing source title or text.");
    const title = compact(raw.title).slice(0, 150);
    const kind2 = ["PDF", "DOCX", "PPTX", "XLSX", "TXT", "CSV", "TSV", "MD", "JSON", "Note", "Chat", "Q&A"].includes(raw.kind) ? raw.kind : "Note";
    let size = 0;
    const sections = [];
    for (const section of raw.sections) {
      check(typeof section?.text === "string", "Invalid text in source.");
      const text2 = section.text.replace(/\r\n?/g, "\n").replace(/[\0-\x08\x0b\x0c\x0e-\x1f]/g, " ").trim();
      if (!text2) continue;
      const question = typeof section.question === "string" ? compact(section.question).slice(0, 1200) : "";
      size += text2.length + question.length;
      check(size <= 15e5 && sections.length < 1e4, tooLong);
      sections.push({ label: compact(section.label || "Part " + (sections.length + 1)).slice(0, 80), text: text2, ...question ? { question } : {} });
    }
    check(sections.length, "No readable text found. Try a text file or paste the content.");
    return { title, kind: kind2, sections };
  }
  function decodePack(data, privateImport = false) {
    check(data?.format === "aero-sources-1" && Array.isArray(data.sources), "Select a valid Aero library file.");
    check(data.sources.length <= 120, "Import up to 120 sources at a time.");
    return data.sources.map((s) => ({ ...normalizeSource(s), off: privateImport && s.off === true }));
  }
  async function readFile(file, progress) {
    const type = file.name.toLowerCase().split(".").at(-1);
    check(formats.split(",").includes("." + type), "Unsupported type. Save as text, PDF or a supported Office file.");
    check(file.size > 0, "This file is empty.");
    check(file.size <= 20 * 1024 * 1024, "Use a file of 20 MB or less.");
    const bytes2 = new Uint8Array(await file.arrayBuffer());
    let sections;
    if (type === "pdf") sections = await (await pdfReader())(bytes2, progress);
    else if (["docx", "pptx", "xlsx"].includes(type)) sections = await office(bytes2, type);
    else {
      let value;
      try {
        value = utf.decode(bytes2);
      } catch {
        throw Error("Save this text as UTF-8 and try again.");
      }
      if (type === "json") {
        let data;
        try {
          data = JSON.parse(value);
        } catch {
          throw Error("Invalid JSON. Check the file and try again.");
        }
        if (data?.format === "aero-sources-1") return decodePack(data, true);
        check(!data?.messages || !data.remembered, "This is a chat history backup. Import a knowledge backup instead.");
        sections = records(data);
      } else if (type === "csv" || type === "tsv") sections = csv(value, type === "csv" ? "," : "	");
      else sections = [{ label: "Text", text: value }];
    }
    return [normalizeSource({ title: file.name, kind: type === "markdown" ? "MD" : type.toUpperCase(), sections })];
  }

  // site/memory.js?v=studio3
  var clean = (s) => String(s || "").trim().replace(/\s+/g, " ");
  var key = (s) => clean(s).toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}+#]+/gu, " ").trim();
  var stop = new Set("a an is are for me to tell i you can could how do does what when about your my the please of it would and have some".split(" "));

  // site/knowledge.js
  var skip = new Set("whats s question answer reply info information does listed stated could u us get learn file provide result where whose do why a an and are as at be by can could did do does for from had has have here how i in into is it me of on or our please that the their there these they this to was we were what when where which who why will with would you your about tell give show find much many per according using based know say says said did file files research paper document report source sources notes text data uploaded upload explain summary summarize summarise key main results findings".split(" "));
  var synonyms = { meeting: "meet", met: "meet", meets: "meet", count: "quantity", amount: "quantity", copies: "quantity", visitors: "visitor", offices: "office", timing: "time", timings: "time", costs: "price", cost: "price", pricing: "price", prices: "price", fee: "price", fees: "price", charge: "price", launches: "launch", launching: "launch", launched: "launch", released: "launch", release: "launch", releasedate: "launch", respondents: "participant", people: "participant", participants: "participant", enrolled: "participant", users: "user", supports: "support", supported: "support", opened: "open", opens: "open", closes: "close", starts: "start", deadline: "due", percentage: "percent", increased: "increase", colour: "color", favourite: "favorite", located: "location", headquartered: "headquarters", contacting: "contact", shipping: "ship", ships: "ship", minutes: "minute", seconds: "second", saved: "save" };
  function terms(value) {
    const raw = key(value).split(" ");
    return raw.filter((s) => s && !skip.has(s)).map((s) => synonyms[s] || (s.length > 4 && !/(?:us|ss|is)$/.test(s) ? s.replace(/s$/, "") : s));
  }
  var clean2 = (s) => s.replace(/\s+/g, " ").trim();
  var uniq = (v) => [...new Set(v)];
  var clip = (text2, n = 780) => text2.length <= n ? text2 : text2.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
  var splitSentences = (s) => s.split(/(?<=[.!?।])\s+(?=[\p{L}\p{N}\p{P}])/u);
  function passages(source) {
    const out = [];
    source.sections.forEach(({ text: text2, label, question }, section) => {
      if (question) {
        out.push({ question, text: text2, label, section });
        return;
      }
      let chunk = "", heading = "", nth = 0;
      const flush = () => {
        if (chunk.trim()) out.push({ text: chunk.trim(), label: label + (nth ? " · " + (nth + 1) : ""), heading, section });
        nth++;
        chunk = "";
      };
      const blocks = text2.split(/\n\s*\n|\n(?=#{1,6}\s|Q(?:uestion)?\s*[:：])/i);
      for (const block of blocks) {
        let paragraph = block.trim();
        if (!paragraph) continue;
        const md = paragraph.match(/^#{1,6}\s+([^\n]+)/);
        if (md) {
          flush();
          heading = md[1].slice(0, 140);
          paragraph = paragraph.slice(md[0].length).trim();
          if (!paragraph) continue;
        }
        const qa = paragraph.match(/^Q(?:uestion)?\s*[:：]\s*(.+?)\s+A(?:nswer)?\s*[:：]\s*([\s\S]+)/i);
        if (qa) {
          flush();
          out.push({ question: qa[1], text: qa[2], label, heading, section });
          continue;
        }
        if (!["CSV", "TSV", "XLSX"].includes(source.kind)) paragraph = paragraph.replace(/([^.!?;:\n])\n(?=[a-z])/g, "$1 ");
        if (chunk.length > 0) flush();
        for (const s of splitSentences(paragraph)) {
          if (s.length + chunk.length > 850) flush();
          for (let j = 0; j < s.length; j += 800) {
            if (j) flush();
            chunk += (chunk ? " " : "") + s.slice(j, j + 800);
          }
        }
        chunk += "\n";
      }
      flush();
    });
    return out;
  }
  function build(list) {
    const rows2 = [], freq = /* @__PURE__ */ new Map();
    let size = 0, chars = 0;
    if (list.length > 120) throw Error("Remove a source before adding more. The limit is 120.");
    for (const source of list) {
      for (const part of source.sections) chars += part.text.length + (part.question?.length || 0);
      if (chars > 4e6) throw Error("This library is full. Remove a file or use a shorter text.");
      if (source.off) continue;
      const title = terms(source.title.replace(/\.[\w]+$/, ""));
      for (const p of passages(source)) {
        if (rows2.length >= 18e3) throw Error("Too many passages. Split or remove a large table.");
        const tf = /* @__PURE__ */ new Map();
        const add = (word, n) => tf.set(word, (tf.get(word) || 0) + n);
        const body = terms(p.text);
        body.forEach((t) => add(t, 1));
        terms(p.heading || "").forEach((t) => add(t, 1.2));
        terms(p.question || "").forEach((t) => add(t, 3.3));
        title.forEach((t) => add(t, 0.24));
        tf.forEach((v, t) => freq.set(t, (freq.get(t) || 0) + 1));
        const length = Math.max(6, body.length);
        rows2.push({ ...p, source, tf, length, id: rows2.length });
        size += length;
      }
    }
    return { rows: rows2, freq, mean: size / Math.max(1, rows2.length) };
  }
  function sentence(row, query2) {
    if (row.question || row.text.length < 220) return clip(row.text, 1100);
    const lines = row.text.split(/\n+/).flatMap(splitSentences).map(clean2).filter(Boolean);
    let best = 0, rank = -1;
    lines.forEach((line2, i) => {
      const tokens = terms(line2);
      const v = query2.reduce((n, t) => n + Number(tokens.includes(t)), 0);
      if (v > rank) {
        best = i;
        rank = v;
      }
    });
    const line = lines[best] || row.text;
    const prefix = best > 0 && /^(?:it|this|they|the result|these|its|their)\b/i.test(line) ? lines[best - 1] + " " : "";
    return clip(prefix + line + (line.length < 85 && lines[best + 1] ? " " + lines[best + 1] : ""));
  }
  var shortTitle = (s) => clip(clean2(s), 84);
  function autoLesson(raw, auto) {
    const q = raw.trim(), explicit = q.match(/^(?:please\s+)?(?:remember(?: this| that)?|learn(?: this| that)?|teach(?: aero)?|save (?:this )?fact|note)\s*[:：,]?\s+([\s\S]+)$/i);
    const body = (explicit ? explicit[1] : q).trim();
    const pair = body.match(/^(?:Q(?:uestion)?:\s*)?(.+?)\s*(?:=>|→|\sA(?:nswer)?:\s)(.+)$/i);
    if (pair && explicit) return { kind: "Q&A", title: shortTitle(pair[1]), sections: [{ label: "Taught in chat", question: pair[1].trim(), text: pair[2].trim() }] };
    if (!body || /\?$/.test(body) || /^(?:how|which|can|could|do|does|who|please|what|why|would|is|are|explain|give|show|when|where|have|help|tell|summari[sz]e|don't|do not|forget|again|my name|call me|i am|i like|i love|i live|i prefer|i'm)\b/i.test(body)) return;
    const claim = body.match(/^(.{2,96}?)\s+(is now|are now|is|are|was|will be|costs?|uses?|has|have|means|offers?|provides?|supports?|starts?|launch(?:es)?|opens?|closes?|holds?|contains?|includes?|requires?|ships?|runs?|works?|saves?|reduces?|improves?|takes?|needs?|covers?|lasts?|allows?)\s+(.+)/i);
    if (!explicit && (!auto || !claim || body.includes("?") || body.length < 9 || /^(?:i|my|you|it|that|this|there|we|they|he|she|aero|here)\b/i.test(body))) return;
    if (!explicit && /\b(?:password|passcode|private key|token|secret|otp|api key|credit card|bank account)\b/i.test(body)) return;
    const title = claim && /^(?:is|are|was|will be)(?: now)?$/i.test(claim[2]) ? claim[1] : body;
    return { kind: "Chat", title: shortTitle(title), sections: [{ label: "Chat fact", text: body }] };
  }
  var uid = () => Date.now().toString(36) + "-" + crypto.getRandomValues(new Uint32Array(2)).join("-");
  var fingerprint = (r) => key(r.kind + " " + (r.sections[0]?.question && r.kind === "Q&A" ? r.sections[0].question : r.title));
  var pack = (items) => ({ format: "aero-sources-1", sources: items.map(normalizeSource) });
  function storage() {
    let open;
    return async function run(data) {
      const db2 = await (open ??= new Promise((resolve, reject) => {
        const req = indexedDB.open("aero-library-v1", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("sources", { keyPath: "id" });
        req.onsuccess = () => resolve(req.result);
        req.onerror = req.onblocked = () => reject(Error("Storage unavailable"));
      }));
      return new Promise((resolve, reject) => {
        const tx = db2.transaction("sources", data ? "readwrite" : "readonly"), store2 = tx.objectStore("sources");
        const res = data ? store2.clear() : store2.getAll();
        if (data) for (const item of data) store2.put(item);
        tx.oncomplete = () => resolve(data || res.result);
        tx.onerror = tx.onabort = () => reject(Error("Storage request failed"));
      });
    };
  }
  function libraryModel() {
    const db2 = storage();
    let local = [], shared = [], index2 = build([]), active = "", last = null, version = 0, waiting = Promise.resolve();
    const model = {
      publicHash: "",
      auto: true,
      session: false,
      offline: false,
      publicError: false,
      get all() {
        return [...local, ...shared];
      },
      get local() {
        return local;
      },
      get count() {
        return index2.rows.length;
      },
      get active() {
        return model.all.find((s) => s.id === active && !s.off);
      },
      focus(id) {
        active = id;
        last = null;
      },
      backup() {
        return { format: "aero-sources-1", sources: local.map((s) => ({ ...normalizeSource(s), off: !!s.off })) };
      },
      website(ids) {
        return pack(model.all.filter((s) => ids.has(s.id)));
      },
      async open(saving) {
        const operation = ++version;
        model.session = !saving;
        model.offline = false;
        model.publicHash = "";
        model.publicError = false;
        local = [];
        active = "";
        last = null;
        try {
          model.auto = localStorage.getItem("aero-auto-learn") !== "off";
        } catch {
        }
        const restore = async () => {
          if (!saving) return [];
          try {
            await waiting;
            return (await db2()).map((s) => ({ ...normalizeSource(s), id: s.id, off: !!s.off, time: s.time || 0 })).sort((a, b) => b.time - a.time);
          } catch {
            model.offline = model.session = true;
            return [];
          }
        };
        const common = async () => {
          if (location.protocol === "file:") return [];
          try {
            const res = await fetch("./aero-knowledge.json", { cache: "no-store", signal: AbortSignal.timeout(5500) });
            if (!res.ok) throw Error();
            const data = await res.text();
            if (data.length > 6e6) throw Error();
            const raw = JSON.parse(data);
            if (crypto.subtle) {
              const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(raw)));
              if (version === operation) model.publicHash = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
            }
            return decodePack(raw).map((s, i) => ({ ...s, id: "web-" + i + "-" + key(s.title), public: true }));
          } catch {
            model.publicError = true;
            return [];
          }
        };
        const [p, g] = await Promise.all([restore(), common()]);
        if (operation !== version) return;
        local = p;
        shared = g;
        try {
          index2 = build(model.all);
        } catch {
          shared = [];
          model.publicError = true;
          index2 = build(local);
        }
      },
      setAuto(value) {
        model.auto = value;
        try {
          localStorage.setItem("aero-auto-learn", value ? "on" : "off");
        } catch {
        }
      },
      async set(items, erase = false) {
        const next2 = build([...items, ...shared]);
        local = items;
        index2 = next2;
        last = null;
        if (!model.active) active = "";
        if (!model.session || erase) {
          const op = waiting.then(() => db2(items));
          waiting = op.catch(() => {
          });
          try {
            await op;
          } catch {
            model.session = model.offline = true;
            if (erase) throw Error("Browser storage could not be erased.");
          }
        }
        if (!erase) model.onchange?.();
      },
      async add(batch2, replaces) {
        let items = local.filter((s) => s.id !== replaces), result = [];
        for (const input of batch2) {
          const s = normalizeSource(input), signature = fingerprint(s);
          const row = { ...s, off: !!input.off, id: uid(), time: Date.now() };
          items = items.filter((x) => fingerprint(x) !== signature);
          items.unshift(row);
          result.push(row);
        }
        await model.set(items);
        return result;
      },
      async remove(id) {
        await model.set(local.filter((x) => x.id !== id));
      },
      async toggle(id) {
        await model.set(local.map((x) => x.id === id ? { ...x, off: !x.off } : x));
      },
      async clear() {
        active = "";
        last = null;
        await model.set([], true);
      },
      async learn(q) {
        const entry = autoLesson(q, model.auto);
        if (!entry) return;
        const [row] = await model.add([entry]);
        return row;
      },
      search(raw, book) {
        const q = key(raw), scope = model.active;
        if (!index2.rows.length) return;
        const prev = last, follow = prev && /^(?:it |what about|how about|and |also |why$|what else|tell me more|more$|continue|when (?:is|was|will) it|where (?:is|was) it|how (?:many|much|long) (?:is|was|does|did|were) (?:it|that|they)|what (?:is|are|was|were|does|did) (?:its?|they|their|that)|summari[sz]e (?:it|this))/.test(q);
        const more = follow && /^(?:what else|tell me more|more$|continue)/.test(q);
        const summary = /^(?:please )?(?:summari[sz]e|summary|outline|give me (?:a |the )?(?:summary|overview|key points)|key (?:points|findings)|what are the (?:key |main )?(?:findings|results))/.test(q);
        const named = model.all.find((s) => !s.off && key(s.title.replace(/\.[a-z]+$/i, "")).length >= 4 && (" " + q + " ").includes(" " + key(s.title.replace(/\.[a-z]+$/i, "")) + " "));
        const target = scope || named || (follow || summary ? prev?.source : null);
        let rows2 = target ? index2.rows.filter((r) => r.source === target) : index2.rows;
        const query2 = uniq(terms(raw)).slice(0, 45);
        const askOnly = scope || summary || /\b(?:in (?:the |my )?(?:paper|file|study|document|report)|from (?:the |my )?(?:document|files?|report|study)|according to)\b/.test(q);
        const miss = () => askOnly ? { text: "I couldn’t find that in " + (scope ? scope.title : "the active sources") + ". Try a different term or choose another source.", kind: "No matching passage", options: ["Summarize this file"] } : null;
        if (!query2.length && !summary && !more && !rows2.some((row) => row.question && key(row.question) === q)) return miss();
        if (summary && !target && !query2.length && new Set(rows2.map((r) => r.source.id)).size > 1) return { text: "Choose one file in Train Aero, select Ask about this, then ask for a summary.", kind: "Sources", options: [] };
        const extras = follow && !more ? prev.query.filter((t) => !query2.includes(t)).slice(0, 4) : [];
        const anchors = /* @__PURE__ */ new Map();
        for (const hit of book.neighbors(raw, -1)) {
          const ref = hit.row.refs?.[0];
          if (ref && hit.row.vote === 1 && !hit.row.correction && hit.strength >= 0.66) {
            const id = ref.id + "#" + ref.label;
            anchors.set(id, Math.max(anchors.get(id) || 0, hit.strength));
          }
          if (anchors.size >= 6) break;
        }
        const ranked = [];
        for (const row of rows2) {
          const prompt = key(row.question || "");
          const exact = !!prompt && prompt === q;
          let n = 0, score = 0;
          for (const word of query2) {
            const tf = row.tf.get(word) || 0;
            if (!tf) continue;
            n++;
            const idf = Math.log(1 + (index2.rows.length + 0.5) / (index2.freq.get(word) + 0.5));
            score += idf * (tf * 2.3) / (tf + 1.3 * (0.3 + 0.7 * row.length / index2.mean));
          }
          const taught = anchors.get(row.source.id + "#" + row.label) || 0;
          if (exact) score += 1e3;
          else if (taught) score += taught * 4;
          if (!exact && !more && !summary) {
            if (!taught) {
              const matched = query2.filter((t) => (row.tf.get(t) || 0) > 0.25);
              if (!n || n < Math.ceil(query2.length * (target ? 0.4 : 0.54))) continue;
              if (!matched.length && !named) continue;
              if (query2.length >= 2 && matched.length === 1 && target && n === 1 && !extras.length) continue;
            }
            if (n === 1 && query2.length === 1 && row.tf.get(query2[0]) < 0.3 && !named) continue;
            score *= 0.6 + n / query2.length;
            if (prompt && query2.length >= 2 && terms(prompt).some((t) => query2.includes(t))) score *= 1.6;
            if (row.source.kind === "Chat") score *= 1.18;
            if (!row.source.public) score *= 1.07;
            if (extras.length) score += extras.filter((w) => row.tf.has(w)).length * 1.3;
          }
          if (summary && !target && query2.length && !n) continue;
          if (summary) score += 1 / (row.id + 1) + Number(!!row.heading) * 0.07;
          if (more && prev.used.has(row.id)) continue;
          ranked.push({ row, score });
        }
        ranked.sort((a, b) => b.score - a.score || a.row.id - b.row.id);
        if (summary && !target && query2.length && ranked.length) {
          ranked.sort((a, b) => b.score - a.score);
          const best = ranked[0].row.source;
          for (let i = ranked.length - 1; i >= 0; i--) if (ranked[i].row.source !== best) ranked.splice(i, 1);
        }
        if (!ranked.length) return more ? { kind: "Sources", text: "That covers the passages in this source.", options: ["Summarize this file"] } : miss();
        const picks = [], seen = /* @__PURE__ */ new Set();
        for (const { row, score } of ranked) {
          if (!summary && !more && score < ranked[0].score * 0.72) break;
          const value = sentence(row, query2);
          if (!value || book.blocked(value) || seen.has(key(value))) continue;
          seen.add(key(value));
          picks.push({ row, value });
          if (row.question && !summary || picks.length >= (summary ? 4 : more ? 2 : 1)) break;
        }
        if (!picks.length) return miss();
        const first = picks[0].row;
        last = { source: first.source, query: follow ? uniq([...query2, ...prev.query]) : query2, used: /* @__PURE__ */ new Set([...more ? prev.used : [], ...picks.map((p) => p.row.id)]) };
        const refs = picks.map(({ row }) => ({ id: row.source.id, title: row.source.title, label: row.label, section: row.section, quote: clip(row.text, 1100) }));
        return { text: picks.map(({ value }, i) => picks.length === 1 ? value : i + 1 + ". " + value).join("\n\n"), refs, kind: first.question ? "Learned answer" : summary ? "Source summary" : "From your sources", options: ["Tell me more", "Summarize this file"], grounding: picks.map((p) => p.row.text).join("\n") };
      }
    };
    return model;
  }

  // src/core.js
  var site = "https://www.socialmania99.com";
  var edge = "https://socialmania99-aero.socialmania99.workers.dev";
  var repo = "https://github.com/Socialmania99/Socialmania99.github.io";
  var trusted = [site, "https://socialmania99.com", "https://socialmania99.github.io"].includes(location.origin) && window.top === window;
  var equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  var pack2 = (sources2) => ({ format: "aero-sources-1", sources: sources2 });
  var bytes = (sources2) => new TextEncoder().encode(JSON.stringify(pack2(sources2), null, 2) + "\n").length;
  function normalize(list) {
    if (!Array.isArray(list) || list.length > 120) throw Error("Use up to 120 sources.");
    const next2 = list.map(normalizeSource);
    if (bytes(next2) > 7e5) throw Error("This library exceeds the 700 KB publishing limit. Shorten the text or select fewer sources.");
    return next2;
  }
  async function index(sources2) {
    const m = libraryModel();
    m.session = true;
    await m.set(sources2.map((s, i) => ({ ...s, id: "studio-" + i, public: true })));
    return (q) => {
      m.focus("");
      return m.search(q, { neighbors: () => [], blocked: () => false });
    };
  }
  async function sha(raw) {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(raw)));
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function get(url) {
    const res = await fetch(url, { cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(9e3) });
    if (!res.ok) throw Error("Could not load " + url);
    return res.json();
  }
  async function loadPublic() {
    const raw = await get("./aero-knowledge.json");
    if (raw.format !== "aero-sources-1") throw Error("Unsupported public library.");
    const list = normalize(raw.sources);
    if (list.some((s, i) => s.sections.length !== raw.sources[i].sections.length)) throw Error("Unreadable sections in the public file.");
    return { list, hash: await sha(raw) };
  }
  async function status() {
    if (!trusted) return {};
    const cfg = await get("./aero-config.json");
    if (cfg.endpoint !== edge) throw Error("Unexpected service address.");
    const state2 = await get(edge + "/v1/status");
    if (state2.api !== "aero-v1" || state2.publishVersion < 2) throw Error("Incompatible backend.");
    return state2;
  }
  function validKey(k) {
    return /^[\x21-\x7e]{32,200}$/.test(k) && !/^(?:gh[pousr]_|github_pat_|AERO-|sk-)/i.test(k);
  }
  async function publish(k, base, list) {
    if (!trusted || !validKey(k) || !(await status()).owner) throw Error("Check your owner key and website address.");
    const res = await fetch(edge + "/v1/publish", {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(39e3),
      headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" },
      body: JSON.stringify({ confirmed: true, base, library: pack2(normalize(list)) })
    });
    const data = await res.json();
    const reason = { "owner-key": "The owner key was rejected. Check AERO_PUBLISH_KEY.", "github-read": "The Worker could not read the repository. Check GitHub access.", "github-write": "GitHub did not confirm the write. Check the commit history and repository permissions.", "slow-down": "Rate limit reached. Wait a minute and try again.", size: "The library is too large.", changed: "GitHub has a newer version. Wait for Pages, then refresh and reconcile your draft." };
    if (!res.ok || !/^[a-f0-9]{40}$/.test(data.commit || "")) throw Object.assign(Error(reason[data.error] || "Publication was not confirmed. Check GitHub before retrying."), { conflict: res.status === 409 });
    return data.commit;
  }
  async function store() {
    const db2 = await new Promise((ok, no) => {
      const r = indexedDB.open("sm-aero-studio", 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore("state");
        r.result.createObjectStore("history", { autoIncrement: true });
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => no(Error("Storage unavailable."));
    });
    db2.onversionchange = () => db2.close();
    const read = (name, query2) => new Promise((ok, no) => {
      const req = query2(db2.transaction(name).objectStore(name));
      req.onsuccess = () => ok(req.result);
      req.onerror = () => no(req.error);
    });
    return {
      read: () => read("state", (s) => s.get("draft")),
      history: async () => (await read("history", (s) => s.getAll())).reverse(),
      save(current, next2, action, clear = false) {
        return new Promise((ok, no) => {
          const tx = db2.transaction(["state", "history"], "readwrite"), s = tx.objectStore("state"), h = tx.objectStore("history");
          let stale2 = false;
          const req = s.get("draft");
          req.onsuccess = () => {
            if (req.result?.revision !== current?.revision) {
              stale2 = true;
              tx.abort();
              return;
            }
            if (clear) {
              s.delete("draft");
              h.clear();
              return;
            }
            if (current && action) {
              h.add({ list: current.list, at: Date.now(), action });
              const ks = h.getAllKeys();
              ks.onsuccess = () => {
                for (const k of ks.result.slice(0, -20)) h.delete(k);
              };
            }
            s.put(next2, "draft");
          };
          tx.oncomplete = () => ok(next2);
          tx.onabort = () => no(Error(stale2 ? "Another tab changed this workspace. Reload before editing." : "Could not save. Check available browser storage."));
        });
      }
    };
  }
  function changes(base, list) {
    const pending = new Set(base.map((s, i) => i));
    const before = list.map((s) => {
      const i = base.findIndex((b, i2) => pending.has(i2) && equal(s, b));
      if (i >= 0) pending.delete(i);
      return i;
    });
    const entries = list.map((s, i) => {
      if (before[i] >= 0) return { status: "Unchanged", source: s, previous: base[before[i]] };
      const j = base.findIndex((b, j2) => pending.has(j2) && b.title === s.title);
      if (j >= 0) pending.delete(j);
      return { status: j < 0 ? "Added" : "Edited", source: s, previous: base[j] };
    });
    return [...entries, ...Array.from(pending, (i) => ({ status: "Removed", previous: base[i] }))];
  }

  // src/research.js
  var key2 = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}+#]+/gu, " ").trim();
  var text = (x) => x.normalize("NFC").trim().replace(/\r\n?/g, "\n");
  var sensitive = /\b(?:github_pat_|gh[pousr]_|sk-(?:proj-)?)[\w-]{16,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:AERO_PUBLISH_KEY|GITHUB_CONTENTS_TOKEN)\s*[:=]\s*\S{8,}/i;
  function markdown(s) {
    if (!["MD", "TXT"].includes(s.kind) || s.sections.length !== 1 || s.sections[0].question) return s;
    const sections = [];
    let label = s.sections[0].label, lines = [];
    const flush = () => {
      const body = lines.join("\n").trim();
      lines = [];
      if (!body) return;
      if (/^#{1,6} [^\n]+$/.test(body) && body.replace(/^#{1,6} /, "") === label && s.kind === "MD") return;
      const qa = body.match(/^Q(?:uestion)?\s*[:：]\s*(.+?)\s*\nA(?:nswer)?\s*[:：]\s*([\s\S]+)/i);
      sections.push(qa && qa[1].length <= 1200 ? { label, question: qa[1], text: qa[2] } : { label, text: body });
    };
    let inCode = false;
    for (const line of s.sections[0].text.split("\n")) {
      if (/^\s*(?:```|~~~)/.test(line)) inCode = !inCode;
      const h = !inCode && s.kind === "MD" && line.match(/^#{1,6}\s+(.+)/);
      if (h || !inCode && /^Q(?:uestion)?\s*[:：]/i.test(line)) flush();
      if (h) label = h[1].trim().slice(0, 80);
      lines.push(line);
    }
    flush();
    return sections.length ? normalizeSource({ ...s, sections }) : s;
  }
  async function batch(files, onprogress) {
    const rows2 = [], errors = [];
    if (!files.length || files.length > 20) throw Error("Choose 1–20 documents per import.");
    if (files.reduce((n, f) => n + f.size, 0) > 40 * 1024 * 1024) throw Error("Choose up to 40 MB in one batch.");
    let total = 0;
    for (const f of files) {
      onprogress("Reading " + f.name);
      try {
        const isPack = f.name.toLowerCase().endsWith(".json") && f.size <= 6e6 && JSON.parse(await f.text())?.format === "aero-sources-1";
        const sources2 = await readFile(f, (info) => onprogress("Reading " + f.name + " · " + String(info)));
        for (const source of sources2) {
          if (source.off) {
            errors.push(source.title + " · Paused source skipped.");
            continue;
          }
          const s = isPack ? normalizeSource(source) : markdown(source);
          if (rows2.length >= 120 || total + bytes([s]) > 28e5) throw Error("Import fewer documents or split the file into smaller parts.");
          rows2.push(s);
          total += bytes([s]);
        }
      } catch (e) {
        errors.push(f.name + " · " + (e instanceof SyntaxError ? "Invalid JSON." : e.message));
      }
    }
    return { rows: rows2, errors };
  }
  function inspect(rows2) {
    const seen = /* @__PURE__ */ new Map(), titles = /* @__PURE__ */ new Map(), issues = [];
    for (const [i, s] of rows2.entries()) {
      const here = { i, n: 0 };
      const title = key2(s.title);
      if (titles.has(title)) issues.push({ type: "Repeated title", here, other: titles.get(title) });
      else titles.set(title, here);
      if (sensitive.test(s.title)) issues.push({ type: "Possible secret", here, block: true });
      s.sections.forEach((x, n) => {
        const here2 = { i, n }, q = key2(x.question);
        if (sensitive.test([x.text, x.question, x.label].join("\n"))) issues.push({ type: "Possible secret", here: here2, block: true });
        const ref = q ? "q:" + q : "text:" + text(x.text);
        if (seen.has(ref)) {
          const other = seen.get(ref), conflict = text(rows2[other.i].sections[other.n].text) !== text(x.text);
          issues.push({ type: conflict ? "Conflicting answers" : "Duplicate lesson", here: here2, other, block: conflict });
        } else seen.set(ref, here2);
      });
    }
    return issues;
  }
  function append(list, selected) {
    const signature = (p) => JSON.stringify([key2(p.question), text(p.text)]);
    const seen = new Set(list.flatMap((s) => s.sections.map(signature)));
    const clean3 = [];
    let skipped = 0;
    for (const source of selected) {
      const sections = source.sections.filter((p) => {
        const key3 = signature(p);
        if (seen.has(key3)) {
          skipped++;
          return false;
        }
        seen.add(key3);
        return true;
      });
      if (sections.length) clean3.push({ ...source, sections });
    }
    return { list: [...clean3, ...list], skipped, added: clean3.length };
  }

  // src/visual.js
  var paths = {
    quality: "M12 2L3 6c0 9 3 13 9 16 6-3 9-7 9-16ZM8 12l3 3 5-6",
    overview: "M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z",
    sources: "M4 4v16M8 4v16M12 4v16M16 5l5 14",
    test: "M8 3h8m-6 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8",
    history: "M3 10a9 9 0 1 1 1 7m-1-13v6h6m3-3v6l3 2",
    review: "M5 4h14v17H5zM9 4V2h6v2m-7 9 3 3 5-6",
    feedback: "M4 4h16v13H9l-5 4zM8 9h8M8 13h5",
    book: "M12 6C8 3 5 4 2 5v14c3-1 7-2 10 1 3-3 7-2 10-1V5c-3-1-7-2-10 1v14",
    add: "M12 4v16M4 12h16",
    upload: "M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
    download: "M12 3v13l-5-5m5 5 5-5M4 16v5h16v-5",
    edit: "M5 15 17 3l4 4L9 19l-6 2zM14 6l4 4",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    settings: "M3 7h3m4 0h11m-18 10h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    external: "M9 5H4v15h15v-5M13 4h7v7m0-7L10 14",
    close: "M5 5l14 14M19 5 5 19",
    check: "M4 12l5 5L20 6",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20",
    moon: "M20 15A9 9 0 1 1 9 3 9 9 0 0 0 20 15Z",
    down: "M6 9l6 6 6-6",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    right: "M9 6l6 6-6 6",
    left: "M15 6l-6 6 6 6",
    menu: "M3 5h18M3 12h18M3 19h18",
    file: "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4",
    code: "M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
    spark: "M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6",
    shield: "M12 2L3 6c0 9 3 13 9 16 6-3 9-7 9-16ZM8 12l3 3 5-6",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
    refresh: "M20 10a8 8 0 1 0-1 7m1-13v6h-6"
  };
  var icon = (type, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[type]}"/></svg>`;
  function waves(canvas) {
    if (!canvas) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    canvas.width = 1600;
    canvas.height = 500;
    const glow = c.createLinearGradient(0, 0, 1600, 0);
    for (const [p, col] of [[0, "#267fff00"], [0.26, "#267fff99"], [0.69, "#20defd"], [1, "#5593ff"]]) glow.addColorStop(p, col);
    c.strokeStyle = glow;
    c.fillStyle = glow;
    for (let i = 0; i < 88; i++) {
      const t = i / 87;
      c.globalAlpha = 0.16 + 0.4 * Math.pow(Math.cos(t * 6), 6);
      c.lineWidth = i % 6 === 0 ? 1.3 : 0.7;
      c.beginPath();
      for (let x = 0; x <= 1600; x += 4) {
        const y = 284 + 122 * Math.sin(x * 54e-4 + t * 2.3 - 1.35) + 66 * Math.cos(9e-3 * x - t * 1.7) + 90 * t;
        c.lineTo(x, y);
        if (x % 12 === 0 && i % 4 === 0) c.fillRect(x, y + 16 + t * 22, 2, 2);
      }
      c.stroke();
    }
    let seed = 831;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 245; i++) {
      c.globalAlpha = 0.12 + 0.7 * rand();
      c.beginPath();
      c.arc(rand() * 1600, rand() * 500, rand() * 2.3, 0, 7);
      c.fill();
    }
  }

  // src/app.js
  var $ = (s) => document.querySelector(s);
  var esc = (v) => String(v ?? "").replace(/[<>&"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var btn = (id, label, ic, style = "", data = "") => `<button type="button" data-do="${id}" class="${style}" data-val="${esc(data)}">${ic ? icon(ic) : ""}${esc(label)}</button>`;
  var tool = (id, label, ic, data = "") => `<button type="button" data-do="${id}" class="tool" title="${esc(label)}" aria-label="${esc(label)}" data-val="${esc(data)}">${icon(ic)}</button>`;
  var when = (n) => new Date(n).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" });
  var modal = $("#modal");
  var root = $("#shell");
  var pages = { overview: "Overview", sources: "Source library", test: "Test answers", feedback: "Feedback inbox", quality: "Quality checks", review: "Review & publish", history: "Version history", settings: "Settings" };
  var navLink = (k) => `<a href="#${k}" ${k === page ? 'aria-current="page"' : ""}>${icon(k)}${pages[k]}${k === "review" && diff.length ? ' <span class="count">' + diff.length + "</span>" : ""}</a>`;
  var page;
  var db;
  var draft;
  var live;
  var service = {};
  var committed = "";
  var diff = [];
  var search;
  var stale = false;
  var toastTimer;
  var locking = false;
  var dirty = false;
  var theme = "dark";
  var forceReload = false;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.open) root.classList.remove("open");
  });
  var query = "";
  var kind = "";
  var topic = "";
  var tryQ = "";
  var answer;
  var sources = () => draft.list;
  var parts = () => sources().flatMap((s) => s.sections);
  var changed = () => !equal(draft.base, sources());
  var uuid = () => crypto.randomUUID();
  var state = (base, hash, list = base) => ({ base, hash, list, revision: uuid(), time: Date.now() });
  var describe = (s) => s.sections.length + (s.sections.length === 1 ? " lesson" : " lessons");
  var textOf = (s) => [s.title, s.kind, ...s.sections.flatMap((x) => [x.question, x.text, x.label])].join(" ").toLowerCase();
  var localHint = () => db ? "Saved in this browser" : "Temporary workspace";
  function toast(msg) {
    const t = $("#toast");
    t.hidden = false;
    t.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.hidden = true, 4400);
  }
  function message(msg) {
    const f = $("#notice");
    if (!f) return toast(msg);
    f.textContent = msg;
    f.hidden = false;
    f.scrollIntoView({ block: "nearest" });
  }
  function show(title, html, wide = false) {
    dirty = false;
    modal.className = wide ? "wide" : "";
    modal.innerHTML = `<div class="dialogTitle"><h2 id="modalTitle">${esc(title)}</h2>${tool("close", "Close", "close")}</div><div class="dialogBody">${html}<div id="notice" class="warn" role="alert" hidden></div></div>`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function close(force = false) {
    if (force || !locking && (!dirty || confirm("Discard unsaved edits?"))) {
      dirty = false;
      modal.close();
      modal.replaceChildren();
      return true;
    }
  }
  modal.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  window.onbeforeunload = (e) => {
    if (dirty || locking) {
      e.preventDefault();
      e.returnValue = true;
    }
  };
  function go(route) {
    if (page === route) render();
    else location.hash = route;
  }
  window.onhashchange = () => {
    if (!modal.open || close()) {
      window.scrollTo(0, 0);
      render();
    } else history.replaceState(null, "", "#" + page);
  };
  function backup(list, name = "aero-studio-draft.json") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(pack2(list), null, 2) + "\n"], { type: "application/json" }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  }
  async function next(s, action) {
    const find = await index(s.list);
    if (db) await db.save(draft, s, action);
    draft = s;
    search = find;
    answer = null;
    tryQ = "";
    query = kind = topic = "";
  }
  async function save(rows2, action, route = "sources") {
    await next({ ...state(draft.base, draft.hash, normalize(rows2)), ...committed ? { commit: committed, prior: draft.prior } : {} }, action);
    close(true);
    go(route);
    toast(db ? "Draft saved in this browser." : "Temporary edit. Download a copy before leaving.");
  }
  function banner() {
    let messages = [];
    if (!db) messages.push("Browser storage is unavailable. Download your draft before closing this tab.");
    if (!live) messages.push("The public library is unavailable. Your saved copy is open. Check your connection and refresh before publishing.");
    if (stale) messages.push("The website library changed. Download your draft, then open Settings to load the latest version before reapplying edits.");
    if (forceReload) messages.push("Another tab changed this workspace. Reload to continue.");
    if (committed) messages.push(`GitHub accepted the update. <a href="${repo}/commit/${committed}" target="_blank" rel="noopener">Commit ${committed.slice(0, 8)} ↗</a> · Check the website after Pages updates. ${btn("reload", "Refresh", "refresh", "text")}`);
    return messages.map((m) => '<div class="warn">' + m + "</div>").join("");
  }
  function render() {
    lockInbox();
    if (!draft) return;
    page = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : "overview";
    document.title = pages[page] + " · Aero Studio";
    diff = changes(draft.base, sources()).filter((r) => r.status !== "Unchanged");
    const ready = service.owner;
    root.innerHTML = `<aside><a class="brand" href="#overview"><img src="./assets/social-mania.webp" alt=""><div>Aero Studio<small>Socialmania99</small></div></a>
  <nav aria-label="Workspace"><small>Workspace</small>${["overview", "sources", "test"].map(navLink).join("")}
  <small>Management</small>${["quality", "feedback", "review", "history"].map(navLink).join("")}</nav>
  <div class="bottom"><div class="connection"><b><i class="led ${ready ? "on" : ""}"></i>${ready ? "Worker connected" : "Local workspace"}</b><span>${ready ? "Owner key required to publish" : "Export available"}</span></div>
  <nav>${navLink("settings")}<a href="./">${icon("external")}Back to website</a></nav></div>
 </aside><button class="shade" data-do="menu" aria-label="Close menu"></button>
 <div class="body"><header><div class="crumb">${tool("menu", "Menu", "menu")}<span>Owner dashboard</span>${icon("right", 15)}<strong>${pages[page]}</strong></div>
 <div class="flex">${tool("theme", "Switch appearance", theme === "dark" ? "sun" : "moon")}${btn("review", diff.length ? "Review (" + diff.length + ")" : "Review & publish", "upload", "outline")}</div></header>
 <main>${banner()}<div id="content"></div></main></div>`;
    const content = $("#content");
    if (page === "overview") overview(content);
    if (page === "sources") library(content);
    if (page === "test") {
      content.innerHTML = head("Test answers", "Check which passage Aero retrieves from this draft. No AI credits are used.") + testBox(false);
      showAnswer();
    }
    if (page === "feedback") inbox(content);
    if (page === "quality") quality(content);
    if (page === "review") review(content);
    if (page === "history") versions(content).catch((e) => toast(e.message));
    if (page === "settings") settings(content);
  }
  var head = (h, p, buttons = "") => `<div class="between heading"><div><h1>${h}</h1><p>${p}</p></div><div class="flex">${buttons}</div></div>`;
  var actions = () => btn("add", "New source", "add", "primary") + btn("import", "Import files", "upload", "outline");
  function overview(c) {
    const lessons = parts(), qa = lessons.filter((p) => p.question).length;
    const stats = [["sources", "Sources", sources().length], ["layers", "Lessons", lessons.length], ["feedback", "Q&A pairs", qa], ["edit", "Pending changes", diff.length]];
    c.innerHTML = `<section class="hero"><canvas aria-hidden="true"></canvas><div class="bot" aria-hidden="true"><img src="./assets/aero.webp" alt=""></div>
 <div class="heroText"><div class="eyebrow">${icon("spark", 16)} AERO KNOWLEDGE</div><h1>Training overview</h1>
 <p>Manage what Aero knows and test answers before publishing.</p>
 <div class="flex">${actions()}</div></div></section>
 <div class="stats">${stats.map(([ic, label, n], i) => `<button class="card stat" data-do="${["sources", "sources", "test", "review"][i]}"><span class="tile t${i}">${icon(ic, 22)}</span><span><b>${n}</b>${label}</span></button>`).join("")}</div>
 <div class="pair"><section class="card"><div class="between panelTitle"><h2>Source library</h2><a href="#sources">View all ${icon("arrow", 15)}</a></div>
 <div id="rows">${rows(sources().slice(0, 5))}</div></section>${testBox(true)}</div>`;
    waves($("canvas"));
    showAnswer();
  }
  function rows(list) {
    if (!list.length) return '<div class="empty">No matching sources. Try another filter or add a new source.</div>';
    return list.map((s) => {
      const i = sources().indexOf(s), ic = { "Q&A": "feedback", JSON: "code", Note: "edit" }[s.kind] || "file", drafted = diff.some((d) => d.source === s);
      return `<div class="row"><button class="rowTitle" data-do="edit" data-val="${i}"><span class="tile t${ic === "code" ? 0 : ic === "feedback" ? 1 : 2}">${icon(ic)}</span><span>${esc(s.title)}<small>${esc(s.kind)} · ${describe(s)}</small></span></button><span class="pill ${drafted ? "draft" : ""}">${drafted ? "Draft" : committed ? "Sent" : stale || !live ? "Saved" : "Published"}</span>
  ${tool("edit", "Edit " + s.title, "edit", i)}${page === "sources" ? tool("delete", "Delete " + s.title, "trash", i) : ""}</div>`;
    }).join("");
  }
  function library(c) {
    const select = (id, label, items, value) => `<select id="${id}" aria-label="${label}"><option value="">${label}</option>${[...new Set(items)].sort().map((k) => `<option ${k === value ? "selected" : ""}>${esc(k)}</option>`).join("")}</select>`;
    c.innerHTML = head("Source library", "Organize lessons by topic, edit answers and add source material.", actions()) + `<section class="card">
 <div class="filters"><label class="filter">${icon("search")}<input id="query" type="search" aria-label="Search sources" placeholder="Search titles, questions or text" value="${esc(query)}"></label>
 ${select("kind", "All formats", sources().map((s) => s.kind), kind)}
 ${select("topic", "All topics", parts().map((p) => p.label), topic)}</div>
 <div id="rows"></div></section>`;
    const filter = () => {
      query = $("#query").value;
      kind = $("#kind").value;
      topic = $("#topic").value;
      $("#rows").innerHTML = rows(sources().filter((s) => (!kind || s.kind === kind) && (!topic || s.sections.some((l) => l.label === topic)) && textOf(s).includes(query.trim().toLowerCase())));
    };
    $("#query").oninput = $("#kind").onchange = $("#topic").onchange = filter;
    filter();
  }
  function testBox(short) {
    return `<section class="card padded testing"><h2>${icon("test", 20)} ${short ? "Test an answer" : "Draft search"}</h2>
 ${short ? "<p>Try a question against your current draft.</p>" : ""}
 <form id="lookup"><input type="search" id="question" placeholder="Ask a question…" aria-label="Test question" value="${esc(tryQ)}" required maxlength="1200"><button class="primary" aria-label="Find answer">${icon("arrow")}</button></form>
 <div id="result" aria-live="polite"></div></section>`;
  }
  function showAnswer() {
    if (!$("#result")) return;
    const questions = parts().filter((s) => s.question);
    $("#result").innerHTML = answer ? `<h3>${esc(answer.kind)}</h3><p class="copy">${esc(answer.text)}</p>${(answer.refs || []).map((r) => btn("edit", r.title + " · " + r.label, "book", "text", r.id.slice(7) + "," + r.section)).join("")}${btn("clearTest", "Try another", "refresh", "text")}` : `<small>${page === "overview" ? "Suggested questions" : "Saved questions"}</small>${questions.length ? questions.slice(0, page === "overview" ? 3 : 1e3).map((q) => btn("example", q.question, "right", "example", q.question)).join("") : "<p>Add Q&A lessons to see suggestions here.</p>"}`;
    $("#lookup").onsubmit = (e) => {
      e.preventDefault();
      tryQ = $("#question").value.trim();
      if (!tryQ) return;
      answer = search(tryQ) || { kind: "No matching passage", text: "Try a different phrase or add a lesson covering this question." };
      showAnswer();
    };
  }
  var editing;
  function edit(i = -1, n = 0, initial = null) {
    const row = initial || sources()[i] || { title: "", kind: "Q&A", sections: [{ label: "General", text: "" }] };
    editing = { i, n, row: structuredClone(row) };
    show(i < 0 ? "New source" : "Edit source", `<form id="editor">
 <label>Source title<input id="title" maxlength="150" required placeholder="e.g. Copyit · Keyboard shortcuts" value="${esc(row.title)}"></label>
 <div class="between lessonTools"><select id="part" aria-label="Choose lesson"></select><div class="flex">${btn("more", "Add lesson", "add", "outline")}${tool("less", "Remove lesson", "trash")}</div></div>
 <label>Topic or reference<input id="label" maxlength="80" required></label>
 <label>Question <span>Optional for notes</span><input id="prompt" maxlength="1200" placeholder="What would a visitor ask?"></label>
 <label>Answer or passage<textarea id="text" required rows="6" placeholder="Add the text Aero should use…"></textarea></label>
 <div class="between foot"><span>${esc(localHint())} · Draft only</span><div class="flex">${btn("close", "Cancel", null, "text")}<button class="primary" type="submit">${icon("check")}Save draft</button></div></div>
 </form>`, true);
    function part() {
      const { row: r, n: n2 } = editing, sec = r.sections[n2];
      $("#part").innerHTML = r.sections.map((s, j) => `<option value="${j}" ${j === n2 ? "selected" : ""}>${j + 1} / ${r.sections.length} · ${esc(s.label)}</option>`).join("");
      $("#label").value = sec.label;
      $("#prompt").value = sec.question || "";
      $("#text").value = sec.text;
      $("[data-do=less]").disabled = r.sections.length === 1;
    }
    part();
    $("#editor").oninput = (e) => {
      if (e.target.id === "part") return;
      const r = editing.row;
      dirty = true;
      r.title = $("#title").value;
      r.sections[editing.n] = { label: $("#label").value, question: $("#prompt").value, text: $("#text").value };
    };
    $("#part").onchange = (e) => {
      editing.n = Number(e.target.value);
      part();
    };
    $("[data-do=more]").onclick = () => {
      editing.n = editing.row.sections.push({ label: "General", text: "" }) - 1;
      dirty = true;
      part();
      $("#label").select();
    };
    $("[data-do=less]").onclick = () => {
      if (editing.row.sections.length < 2 || !confirm("Remove this lesson from the draft?")) return;
      editing.row.sections.splice(editing.n, 1);
      editing.n = Math.max(0, editing.n - 1);
      dirty = true;
      part();
    };
    $("#editor").onsubmit = async (e) => {
      e.preventDefault();
      if (locking) return;
      const { row: r } = editing;
      if (!r.title.trim()) return message("Enter a title.");
      const bad = r.sections.findIndex((s) => !s.label.trim() || !s.text.trim());
      if (bad >= 0) {
        editing.n = bad;
        part();
        return message("Complete the topic and answer for lesson " + (bad + 1) + ".");
      }
      if (i < 0) r.kind = r.sections.some((s) => s.question?.trim()) ? "Q&A" : "Note";
      const list = sources().slice();
      if (i < 0) list.unshift(r);
      else list[i] = r;
      locking = true;
      try {
        await save(list, (i < 0 ? "Added " : "Edited ") + r.title);
      } catch (e2) {
        message(e2.message);
      } finally {
        locking = false;
      }
    };
  }
  function detail(s, open = false) {
    return `<details ${open ? "open" : ""}><summary>${esc(s.title)} · ${describe(s)}</summary>${s.sections.map((a) => `<article><small>${esc(a.label)}</small><b>${esc(a.question)}</b><p class="copy">${esc(a.text)}</p></article>`).join("")}</details>`;
  }
  function review(c) {
    const block = inspect(sources()).filter((x) => x.block);
    const can = !block.length && changed() && !!live && !stale && !forceReload && !committed;
    const allowed = can && service.owner && trusted;
    const intro = changed() ? "Review every change. Publishing replaces the entire public file, including removals." : "Your draft matches the last saved website library.";
    c.innerHTML = head("Review & publish", intro, btn("backup", "Download draft", "download", "outline")) + `<div class="pair"><section class="card padded">
 <h2>${diff.length} source changes</h2>
 ${diff.map((d) => `<div class="revision"><strong>${d.status}</strong>${d.previous ? "<small>Before</small>" + detail(d.previous) : ""}${d.source ? "<small>After</small>" + detail(d.source, true) : ""}</div>`).join("")}
 ${!diff.length ? "<p>" + (changed() ? "Only the order has changed." : "Add or edit a source, then return here to review it.") + "</p>" : ""}
 <h3>Full outgoing library</h3>${sources().map((s) => detail(s)).join("") || '<div class="warn">This will remove every published source.</div>'}</section>
 <section class="card padded"><h2>${icon("lock")}Owner publishing</h2>
 <p>${sources().length} sources · ${parts().length} lessons · ${(bytes(sources()) / 1e3).toFixed(1)} / 700 KB</p>
 ${block.length ? '<div class="warn">Resolve ' + block.length + ' blocking issues before publishing. <a href="#quality">Open quality checks</a></div>' : ""}
 <p>Only source titles, formats, questions, labels and full text go to the public repository. Check for personal details and secrets.</p>
 ${can ? `<label class="agree"><input type="checkbox" id="consent">I reviewed this entire library for public use and approve all removals.</label>
 ${allowed ? btn("authorize", "Publish as website owner", "upload", "primary full") : `<p>Publishing needs the connected Worker on <a href="${site}/owner.html">Socialmania99</a>. You can still export your approved file.</p>`}
 ${btn("export", "Export website file", "download", "outline full")}` : ""}
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">GitHub history ${icon("external", 15)}</a></section></div>`;
    if (can) {
      const sync = () => {
        for (const el of c.querySelectorAll(".full")) el.disabled = !$("#consent").checked;
      };
      $("#consent").onchange = sync;
      sync();
    }
  }
  function authorize() {
    if (inspect(sources()).some((i) => i.block) || !$("#consent")?.checked || !trusted || stale || forceReload || !live || committed || !changed()) return;
    show("Publish to Socialmania99", `<p>Replace the public library with <b>${sources().length} sources and ${parts().length} lessons</b> on GitHub? ${!sources().length ? "All current lessons will be removed." : ""}</p><p>Enter your Aero publishing key. It goes only to your Cloudflare Worker. Do not use a GitHub token or backup code.</p>
 <form id="publishForm" autocomplete="off"><label>Owner publishing key<input id="key" type="password" required maxlength="200" autocomplete="off" spellcheck="false"></label>
 <div class="foot flex">${btn("close", "Cancel", null, "text")}<button class="primary" type="submit" id="send">${icon("lock")}Confirm publication</button></div></form>
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">Check GitHub history ${icon("external")}</a>`);
    $("#key").focus();
    $("#publishForm").onsubmit = async (e) => {
      e.preventDefault();
      if (locking || forceReload || stale || committed) return;
      const k = $("#key").value.trim();
      $("#key").value = "";
      if (k.length >= 32 && JSON.stringify(pack2(sources())).includes(k)) return message("Remove the publishing key from the library before publishing.");
      if (!validKey(k)) return message("Use only the 32–200 character Aero publishing key.");
      locking = true;
      $("#send").disabled = true;
      $("#send").textContent = "Publishing…";
      try {
        if (db && (await db.read())?.revision !== draft.revision) throw Error("Workspace changed in another tab. Reload this page.");
        const id = await publish(k, draft.hash, sources());
        committed = id;
        const result = { ...state(sources(), await sha(pack2(sources()))), commit: id, prior: draft.hash };
        try {
          await next(result, "Published " + id.slice(0, 8));
        } catch {
          forceReload = true;
        }
        close(true);
        render();
        toast("GitHub accepted the update. Check Pages before your next edit.");
      } catch (e2) {
        if (e2.conflict) {
          stale = true;
          close(true);
          render();
          toast(e2.message);
        } else {
          message(e2 instanceof TypeError || e2.name === "TimeoutError" ? "No confirmation. Check the GitHub history before retrying." : e2.message);
          $("#send").disabled = false;
          $("#send").textContent = "Confirm publication";
        }
      } finally {
        locking = false;
      }
    };
  }
  async function versions(c) {
    const history2 = db ? await db.history() : [];
    c.innerHTML = head("Version history", "This browser keeps up to 20 snapshots from before each change. Restore creates a draft.", btn("backup", "Download draft", "download", "outline")) + `<section class="card padded"><h2>Local snapshots</h2>${history2.map((v, i) => `<div class="between revision"><div><small>${when(v.at)} · ${v.list.length} sources</small><b>Before · ${esc(v.action)}</b></div>${btn("inspect", "View snapshot", "history", "outline", i)}</div>`).join("") || "<p>Your first saved change will create a snapshot here.</p>"}
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">See public versions on GitHub ${icon("external")}</a></section>`;
    c.querySelectorAll("[data-do=inspect]").forEach((b) => b.onclick = () => {
      const v = history2[+b.dataset.val];
      show("Snapshot · " + when(v.at), v.list.map((s) => detail(s)).join("") + `<div class="foot flex">${btn("old", "Download", "download", "outline")}${btn("restore", "Restore to draft", "history", "primary")}</div>`, true);
      $("[data-do=old]").onclick = () => backup(v.list);
      $("[data-do=restore]").onclick = () => save(v.list, "Restored a snapshot", "review").catch((e) => message(e.message));
    });
  }
  function settings(c) {
    c.innerHTML = head("Settings", "Your draft stays in this browser profile. Anyone with access to this browser profile can read it.") + `<div class="pair"><section class="card padded"><h2>Workspace</h2><p>${localHint()}. The editor stores source text and version history separately from chat. It never imports chats automatically.</p>
 <div class="flex">${btn("backup", "Download draft", "download", "outline")}${btn("reset", "Load website copy", "refresh", "outline")}</div>
 <h3>Clear local data</h3><p>Remove this draft and version history. Your published file, private chat and trained sources stay intact.</p>
 ${btn("erase", "Clear workspace", "trash", "danger")}</section>
 <section class="card padded"><h2>Connection</h2><p>Public file · ${live ? live.list.length + " sources" : "Unavailable"}<br>Owner publishing · ${service.owner ? "Configured" : "Unavailable"}<br>Cloud AI · ${service.ai ? esc(service.model) : "Unavailable"}</p>
 ${btn("reload", "Check again", "refresh", "outline")}
 <h3>Appearance</h3>${btn("theme", theme === "dark" ? "Light mode" : "Dark mode", theme === "dark" ? "sun" : "moon", "outline")}</section></div>`;
  }
  async function handle(op, val) {
    switch (op) {
      case "theme":
        theme = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = theme;
        try {
          localStorage.setItem("aero-studio-theme", theme);
        } catch {
        }
        render();
        break;
      case "menu":
        root.classList.toggle("open");
        break;
      case "close":
        close();
        break;
      case "add":
        edit();
        break;
      case "import":
        imports();
        break;
      case "unlock":
        unlock();
        break;
      case "lockInbox":
        lockInbox();
        break;
      case "resolve":
        await resolveIssue(val);
        break;
      case "edit":
        edit(...val.split(",").map(Number));
        break;
      case "delete":
        if (confirm("Remove “" + sources()[+val].title + "” from the draft?")) await save(sources().filter((_, i) => i !== +val), "Removed " + sources()[+val].title);
        break;
      case "example":
        $("#question").value = val;
        $("#lookup").requestSubmit();
        break;
      case "clearTest":
        answer = null;
        tryQ = "";
        $("#question").value = "";
        showAnswer();
        $("#question").focus();
        break;
      case "backup":
        backup(sources());
        break;
      case "export":
        if ($("#consent")?.checked && !stale && !forceReload) backup(sources(), "aero-knowledge.json");
        break;
      case "authorize":
        authorize();
        break;
      case "reset":
        if (confirm("Replace this draft with the current website library?")) {
          const copy = await loadPublic();
          await next(state(copy.list, copy.hash), "Loaded website copy");
          location.reload();
        }
        break;
      case "erase":
        if (confirm("Permanently clear this browser’s Studio draft and history?")) {
          if (db) await db.save(draft, null, "", true);
          location.reload();
        }
        break;
      case "reload":
        location.reload();
        break;
      default:
        if (Object.hasOwn(pages, op)) go(op);
    }
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("aside a")) root.classList.remove("open");
    const b = e.target.closest("[data-do]");
    if (!b || locking) return;
    handle(b.dataset.do, b.dataset.val).catch((e2) => message(e2.message));
  });
  window.addEventListener("pagehide", () => {
    if ($("#key")) $("#key").value = "";
  });
  async function start() {
    try {
      theme = (localStorage.getItem("aero-studio-theme") || localStorage.getItem("sm-theme")) === "light" ? "light" : "dark";
    } catch {
    }
    document.documentElement.dataset.theme = theme;
    const getting = loadPublic().catch(() => null);
    const connection = status().catch(() => ({}));
    try {
      db = await store();
      draft = await db.read();
    } catch {
      db = null;
    }
    live = await getting;
    if (!live && !draft) throw Error("Open the dashboard on your website with its original aero-knowledge.json file. Check your connection and try again.");
    if (!draft || live && (!draft.commit && !changed() && live.hash !== draft.hash || equal(live.list, sources()) && live.hash !== draft.hash || draft.commit && live.hash === draft.hash)) {
      const fresh = state(live.list, live.hash, draft?.commit && draft.hash === live.hash ? sources() : live.list);
      if (db) try {
        await db.save(draft, fresh, null);
      } catch (e) {
        if (draft || e.message.includes("tab")) throw e;
        db = null;
      }
      draft = fresh;
    }
    committed = draft.commit || "";
    stale = !!live && draft.hash !== live.hash && (!committed || draft.prior !== live.hash);
    search = await index(sources());
    render();
    service = await connection;
    if (!modal.open && ["review", "settings", "feedback"].includes(page)) {
      const agreed = $("#consent")?.checked;
      render();
      if (agreed && $("#consent")) {
        $("#consent").checked = true;
        $("#consent").dispatchEvent(new Event("change"));
      }
    } else if (service.owner && $(".connection")) $(".connection").innerHTML = '<b><i class="led on"></i>Worker connected</b><span>Owner key required to publish</span>';
  }
  var lockInbox = () => {
  };
  var ratings = { missing: "Missing answer", incorrect: "Incorrect answer", helpful: "Helpful answer" };
  async function mailRequest(key3, body) {
    const response = await fetch("https://socialmania99-aero.socialmania99.workers.dev/v1/owner/inbox", {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(12e3),
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key3 },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw Error(response.status === 403 ? "Check the Aero publishing key." : response.status === 429 ? "Wait a minute before retrying." : "The feedback inbox is unavailable. Check the Worker version.");
    return response.json();
  }
  function inbox(c) {
    c.innerHTML = head("Feedback inbox", "Review questions visitors explicitly agreed to share. Private conversations are excluded.") + `<section class="card padded"><h2>${icon("lock")}Owner access</h2><p>Feedback stays on your Worker for up to 30 days or until you remove it. Only a reviewed, published lesson becomes public.</p>
 ${trusted && service.owner && service.feedbackVersion === 1 ? btn("unlock", "Unlock inbox", "lock", "primary") : '<div class="warn">The inbox needs the Phase 3C Worker on the connected website. Editing and exporting lessons are still available.</div>' + btn("reload", "Check connection", "refresh", "outline")}</section>`;
  }
  function unlock() {
    if (!trusted || !service.owner || service.feedbackVersion !== 1) return;
    show("Owner access", `<p>Use the Aero publishing key. This view locks when you leave the page, switch tabs or after five minutes.</p>
 <form id="access" autocomplete="off"><label>Owner publishing key<input id="key" autocomplete="off" type="password" maxlength="200" required></label>
 <div class="flex foot">${btn("close", "Cancel", null, "text")}<button class="primary" type="submit">Open inbox</button></div></form>`);
    const form = $("#access");
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (locking) return;
      let key3 = $("#key").value.trim();
      $("#key").value = "";
      if (!validKey(key3)) return message("Use only the Aero publishing key.");
      locking = true;
      const c = $("#content");
      try {
        let draw = function() {
          c.innerHTML = head("Feedback inbox", "Counts reflect open submissions only. Remove resolved feedback to make room for new questions.", btn("lockInbox", "Lock", "lock", "outline")) + '<div class="stats">' + [["all", "In inbox"], ...Object.entries(ratings)].map(([type, label]) => `<div class="card stat"><span><b>${items.filter((s) => type === "all" || s.category === type).length}</b>${label}</span></div>`).join("") + `</div><section class="card padded"><h2>Learning suggestions</h2><p>Treat feedback as unverified. Review the question, write your own answer and save it as a draft.</p>
    ${items.slice().reverse().map((item) => `<div class="revision"><small>${ratings[item.category]} · ${when(item.time)}</small>
      <p class="copy">${esc(item.question || "Rating only")}</p>
      <div class="flex">${item.question ? btn("candidate", "Draft answer", "add", "outline", item.id) : ""}${btn("dismiss", "Remove", "trash", "text", item.id)}</div></div>`).join("") || "<p>No open feedback yet.</p>"}</section>`;
          for (const b of c.querySelectorAll("[data-do=candidate]")) b.onclick = () => {
            const item = items.find((x) => x.id === b.dataset.val);
            if (!item) return;
            const q = item.question;
            lockInbox();
            edit(-1, 0, { kind: "Q&A", title: q.slice(0, 150), sections: [{ label: "Website FAQ", question: q, text: "" }] });
          };
          for (const b of c.querySelectorAll("[data-do=dismiss]")) b.onclick = async () => {
            if (!key3 || !confirm("Delete this feedback from the Worker? This cannot be undone.")) return;
            b.disabled = true;
            try {
              const res = await mailRequest(key3, { op: "remove", id: b.dataset.val });
              if (!key3 || !res.ok) return;
              items = items.filter((x) => x.id !== b.dataset.val);
              draw();
            } catch (e2) {
              toast(e2.message);
              b.disabled = false;
            }
          };
        };
        let { items } = await mailRequest(key3, { op: "list" });
        if (!form.isConnected || !c.isConnected || document.hidden || page !== "feedback") return;
        close(true);
        let timer;
        lockInbox = () => {
          key3 = "";
          items = [];
          clearTimeout(timer);
          lockInbox = () => {
          };
          if (c.isConnected) inbox(c);
        };
        timer = setTimeout(() => lockInbox(), 3e5);
        draw();
      } catch (e2) {
        message(e2.message);
      } finally {
        locking = false;
      }
    };
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      lockInbox();
      if ($("#key")) $("#key").value = "";
    }
  });
  window.addEventListener("pagehide", () => lockInbox());
  start().catch((e) => {
    root.innerHTML = `<main><h1>Couldn’t open Aero Studio</h1><p>${esc(e.message)}</p><a href="${site}/owner.html">Open website dashboard ↗</a> ${btn("reload", "Retry", "refresh", "outline")}</main>`;
  });
  function imports() {
    show("Import research", `<p>Extract text in this browser. Review the original filenames and passages before adding anything to the draft.</p>
 <label class="drop" id="drop">${icon("upload", 28)}<b>Drop documents here or choose files</b>
 <span>PDF, DOCX, PPTX, XLSX, CSV, TSV, TXT, Markdown or JSON</span>
 <input type="file" id="files" multiple accept="${formats}"></label>
 <p class="limit">Up to 20 files, 20 MB each and 40 MB total. Scanned pages need OCR first. For a table of Q&A pairs, use Question and Answer as the column headers.</p>
 <div role="status" id="progress"></div><div id="stage"></div>`, true);
    const drop = $("#drop"), field = $("#files"), output = $("#stage"), progress = $("#progress");
    let generation = 0;
    async function upload(files) {
      if (!files.length) return;
      const run = ++generation;
      output.innerHTML = "";
      $("#notice").hidden = true;
      let result;
      try {
        result = await batch([...files], (msg) => {
          if (run === generation) progress.textContent = msg;
        });
      } catch (e) {
        progress.textContent = e.message;
        return;
      }
      if (run !== generation || !field.isConnected) return;
      const { rows: rows2, errors } = result;
      progress.textContent = rows2.length + " readable sources";
      output.innerHTML = errors.map((s) => '<div class="warn">' + esc(s) + "</div>").join("");
      if (!rows2.length) return;
      output.insertAdjacentHTML("beforeend", `<div class="between"><label class="agree"><input type="checkbox" id="all" checked>Select all</label><span>Review each source below</span></div>
  ${rows2.map((s) => `<div class="pick"><input type="checkbox" checked aria-label="Include ${esc(s.title)}">${detail(s)}</div>`).join("")}
  <div id="importInfo" class="warn"></div>
  <div class="foot flex">${btn("close", "Cancel", null, "text")}${btn("merge", "Add to draft", "add", "primary")}</div>`);
      const checks = [...output.querySelectorAll(".pick input")];
      const merge = $("[data-do=merge]"), all = $("#all");
      let plan;
      const update = () => {
        const selected = rows2.filter((s, i) => checks[i].checked);
        all.indeterminate = !!selected.length && selected.length < rows2.length;
        all.checked = selected.length === rows2.length;
        plan = append(sources(), selected);
        const k = bytes(plan.list), warnings = inspect(plan.list).filter((x) => x.block);
        $("#importInfo").textContent = `${plan.added} new sources · ${plan.skipped} duplicate lessons skipped · ${(k / 1e3).toFixed(1)} / 700 KB. ` + (warnings.length ? `${warnings.length} issues need review before publishing. ` : "") + (k > 7e5 || plan.list.length > 120 ? "Select fewer sources." : "Existing sources will be kept.");
        merge.disabled = !plan.added || k > 7e5 || plan.list.length > 120;
      };
      checks.forEach((c) => c.onchange = update);
      all.onchange = () => {
        checks.forEach((c) => c.checked = all.checked);
        update();
      };
      update();
      merge.onclick = async () => {
        if (locking) return;
        locking = true;
        try {
          await save(plan.list, "Imported " + plan.added + " sources", inspect(plan.list).length ? "quality" : "sources");
        } catch (e) {
          message(e.message);
        } finally {
          locking = false;
        }
      };
    }
    field.onchange = () => upload(field.files);
    drop.ondragover = (e) => {
      e.preventDefault();
      drop.classList.add("over");
    };
    drop.ondragleave = () => drop.classList.remove("over");
    drop.ondrop = (e) => {
      e.preventDefault();
      drop.classList.remove("over");
      upload(e.dataTransfer.files);
    };
  }
  function quality(c) {
    const issues = inspect(sources());
    const one = ({ i, n }) => {
      const s = sources()[i], x = s.sections[n];
      return `<article><div class="between"><b>${esc(s.title)}</b>${btn("edit", "Edit", "edit", "outline", i + "," + n)}</div>
  <small>${esc(x.label)} · Lesson ${n + 1}</small><b>${esc(x.question)}</b><p class="copy">${esc(x.text)}</p></article>`;
    };
    c.innerHTML = head("Quality checks", "Find repeated titles, duplicate lessons, conflicting answers and common key patterns.", btn("import", "Import files", "upload", "outline")) + `<section class="card padded"><h2>${icon("shield")}${issues.length ? "Review " + issues.length + " findings" : "No matches found"}</h2>
 <p>Matching questions with different answers and likely credentials block publication in Studio. Similar meanings and other private information still need your review.</p>
 ${issues.slice(0, 50).map((item) => `<div class="finding"><h3>${item.type} <span class="pill ${item.block ? "draft" : ""}">${item.block ? "Resolve first" : "Check"}</span></h3>
 <div class="compare">${item.other ? one(item.other) : ""}${one(item.here)}</div>
 ${item.other ? btn("resolve", "Remove second " + (item.type === "Repeated title" ? "source" : "lesson"), "trash", "danger", JSON.stringify([item.here.i, item.here.n, item.type === "Repeated title"])) : ""}</div>`).join("")}
 ${issues.length > 50 ? "<p>Showing the first 50. Resolve items to see more.</p>" : ""}
 <div class="flex foot">${btn("review", "Review library", "review", "primary")}</div></section>`;
  }
  async function resolveIssue(val) {
    const [i, n, whole] = JSON.parse(val), next2 = structuredClone(sources());
    if (!confirm("Remove " + (whole || next2[i].sections.length === 1 ? "this source" : "this lesson") + " from the draft?")) return;
    if (whole || next2[i].sections.length === 1) next2.splice(i, 1);
    else next2[i].sections.splice(n, 1);
    await save(next2, "Resolved a quality finding", "quality");
  }
})();
