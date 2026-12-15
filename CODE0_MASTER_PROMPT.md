# Code0 Prompts for ApplyTrack

Paste these into the Code0 VS Code extension (https://marketplace.visualstudio.com/items?itemName=frigga.code0), one at a time. Record the real suggestions and your own verification in the README section "AI-Assisted Development Experience – Code0". Do not write results you did not actually get.

## 0. Project context (paste first)
ApplyTrack is a MERN job-application tracker. Backend: Express + Mongoose in `server/src` (routes → controllers → model, central error handler). Frontend: React + Vite in `client/src` (components, pages/Dashboard.jsx, services/api.js). Endpoints: /api/health, /api/applications (CRUD, search, status and jobType filters), /api/applications/stats/summary.

## 1. Backend architecture
Review `server/src/controllers/applicationController.js` and `server/src/middleware/errorHandler.js`. Are HTTP status codes and error shapes consistent? List concrete improvements and explain why.

## 2. Schema and validation
Review `server/src/models/JobApplication.js`. What validations or indexes are missing? Which queries would benefit from an index?

## 3. React components
Explain how `client/src/components/ApplicationForm.jsx` manages state and validation. Suggest accessibility or UX improvements without adding libraries.

## 4. Integration debugging
Explain how `client/src/services/api.js` turns server errors into messages the UI displays. What happens if the backend is offline? How would I debug a CORS error?

## 5. Review and testing
Review the whole project for bugs and security issues (input handling, regex search, CORS). Suggest additional Jest tests for `server/tests/applications.test.js`.

## 6. Interview preparation
Give me 10 likely interview questions about this project (architecture, MongoDB aggregation, validation, state management) and model answers based on the actual code.
