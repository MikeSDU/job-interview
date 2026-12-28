# AI Job Interview Simulator

This website runs a two-question English interview for an entry-level business role involving AI. The opening question is fixed. Gemini adapts the second question to the first response and evaluates both answers after the second response. Select **Download transcript** to save both questions, both answers and the feedback.

## Run locally

1. Install Node.js 24.
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your Google AI Studio key.
3. Run `node --env-file=.env server.js` and open [localhost:3000](http://localhost:3000).

Use fictional examples in interview answers. Submitted answers are sent to Gemini. The server keeps interview sessions in memory for up to 30 minutes. Refreshing the page starts the interface over, so download the transcript before closing or reloading it.

## Publish on GitHub and Render

1. Create a GitHub repository and upload the contents of this folder, including `render.yaml` and `.gitignore`. Keep your local `.env` out of the repository.
2. In Render, choose **New → Blueprint**, connect the repository and supply the `GEMINI_API_KEY` secret when prompted. The included Blueprint configures one free Node web service.
3. Open the Render URL, complete an interview and download the resulting transcript. Use the Render URL and that transcript for the website portion of the assignment.

If configuring a web service manually, choose Node, use `npm install` as the build command and `npm start` as the start command. Add `GEMINI_API_KEY` under **Environment** and use `/health` as the health check path.

## Gemini configuration

The default model is `gemini-3.1-flash-lite`. Set `GEMINI_MODEL` to a compatible Gemini model enabled for your AI Studio project if needed. The server uses two successful Gemini calls per completed interview. It allows up to eight outgoing calls per minute per server instance by default. Lower `GEMINI_REQUESTS_PER_MINUTE` if needed for your project quota. When limited, the page keeps the typed answer and shows a retry countdown.
