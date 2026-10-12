# ClassFlow — AI Teaching Assistant (working prototype)

A React + Vite prototype for demonstrating a classroom lesson workflow: teacher recording, transcript editing, administration review, academic approval, and student access to published lessons.

## Requirements
- Node.js 20 LTS or newer (install from https://nodejs.org/)
- Chrome or Edge recommended for microphone recording and browser speech recognition
- A laptop with microphone access

## Run locally
1. Extract this folder.
2. Open a terminal in the `ai-teaching-assistant` folder.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL Vite prints, normally `http://localhost:5173`.
6. Allow microphone access when prompted.

## Demo flow
- Use **New lesson** to create a lesson with class, subject, topic, teacher and period.
- In the Teacher role, record a short audio sample. Stop it and use Download audio to keep a copy.
- Browser speech recognition is an optional separate tool; support varies by browser. You can also type/paste a transcript.
- Change the role using the top-right role selector:
  - **Administration**: edit transcript and click Submit for approval.
  - **Academic reviewer**: select a lesson awaiting approval, then Approve & publish or Request changes.
  - **Student**: only lessons with Published status appear.
- Demo lessons and metadata are saved to localStorage in the current browser. The audio blob is held in memory until the page is reloaded; download it if you want to keep it.
- Reset demo data restores the sample lessons.

## Important limitations
This is a local workflow prototype, not a production school platform. Role switching is a demonstration, not authentication or authorization. It does not upload recordings, securely store audio, or call Google Cloud Speech-to-Text. Do not record real students or upload sensitive classroom content until the school has approved the process and a secure backend, access rules, consent, and retention policies are implemented.

## Suggested next production stages
1. Add Firebase Authentication and server-enforced role permissions.
2. Store lesson metadata in Firestore and audio in private Cloud Storage.
3. Add a backend endpoint that calls Google Cloud Speech-to-Text; never place service-account keys or secret API credentials in frontend code.
4. Store each edited lesson as a version and log approval actions.
5. Add student-class membership rules and notifications after approval.
6. Add video/audio clipping with a backend FFmpeg worker if required.

## Official setup references
- Google Cloud Speech-to-Text setup: https://docs.cloud.google.com/speech-to-text/docs/setup
- Speech-to-Text quickstart: https://docs.cloud.google.com/speech-to-text/docs/quickstart
- Firebase pricing plans: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
