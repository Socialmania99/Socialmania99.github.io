# Aero Studio · Delivery phases

## 4A · Guest workspace, delivered in this package

| Area | What works |
|---|---|
| Homepage | Original Ask Aero and Classic switch with entry points to Studio |
| Public workspace | /aero/ with desktop and mobile layouts, light and dark themes, local history, search, rename, export and deletion |
| Chat | Existing GPT-OSS 120B endpoint, direct replies, up to four recent exchanges, language and response preferences |
| Library | Aero Auto matches exact approved questions locally. Aero Library searches published material locally. |
| Research | Local text extraction using the site's existing document readers, question-specific passage review and consent |
| Voice | Dictation and read-aloud where browser and device support them |
| Images | Optional Worker update with FLUX.1 Schnell, prompt screening, six styles, downloads and guest limits |
| Owner | Existing /owner.html for managing approved knowledge, test answers and publishing |

The public workspace has one cloud chat model in this phase. No provider key, new subscription, user database or payment flow is included. The owner dashboard manages a knowledge library and examples. Base model weights are unchanged.

## Next releases

| Phase | Deliverable | Test before release |
|---|---|---|
| 4B | Verified signup, sign-in, sign-out, password reset, secure sessions, isolated account history, deletion and separate owner authorization | Two independent accounts cannot access one another’s data. Guest history only migrates by choice. |
| 4C | Provider connections and catalog for available OpenAI GPT, Anthropic Claude, Google Gemini, DeepSeek, xAI, Mistral, Llama and Qwen models | Validate credentials, provider availability and live costs. Offer only connected, tested model IDs. |
| 4D | Aero Auto task routing, manual selection, model comparison, compatible fallback and provider privacy controls | Preserve explicit user choices and require consent before a different provider receives a prompt. |
| 4E | Account-based usage accounting and daily guest safeguards. Reserve credits before generation and reconcile actual usage. | Enforce the proposed free media choice of three basic images OR one basic video per UTC day, without concurrent double spending. Test failed-job refunds and premium restrictions before enabling video. |
| 4F | Time-limited trials, reminders, free-plan fallback and abuse controls | Expired trials retain access to the free tier. No automatic charges without authorization. |
| 4G | Razorpay checkout, signed payment notifications, subscriptions, renewals, failed payments, cancellation and plan limits | Test in sandbox. Duplicate and out-of-order events cannot grant duplicate credits. Confirm plan pricing before launch. |
| 4H | Additional image engines, video generation jobs, progress, cancellation, media storage, cloud transcription, speech generation and voice conversations | Test cost caps, safety review, retention, downloads and handling of provider failures. |
| 4I | Private and public libraries, retrieval improvements, owner-reviewed datasets and evaluation | Check citations, permissions and accuracy. Any fine-tuning requires a suitable model, a licensed dataset, separate compute and evaluation. |
| 4J | Admin dashboard for providers, models, users, usage, costs, subscriptions, owner training and feedback | Verify server-side admin roles, audit logs, key rotation and spending controls. |
| 4K | Security, privacy, copyright and abuse testing | Resolve critical findings and validate data export, deletion and recovery. |
| 4L | Limited launch followed by broader rollout | Check real provider latency, payment reconciliation and cost per active subscriber. |

Provider models depend on API availability, terms, account eligibility and budgets. A personal chatbot subscription does not establish service credentials for this platform. Subscription prices and allowances remain proposed until there is real usage data.

