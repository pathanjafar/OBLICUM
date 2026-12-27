# Orbit Tutor

Open **Ask Tutor** from any screen. Select a course lesson or a Knowledge Tree node to give the tutor context. Expand the panel for full screen. Press Enter to send, Shift+Enter for a line break, or the stop button to interrupt a reply.

Each topic keeps a separate conversation in memory while the page stays open. Switching topics cancels a pending reply. The browser keeps up to 15 threads of 25 turns each. A request includes the current topic reference, question, up to four recent exchanges and an optional PNG or JPEG up to 2 MB. Attachments are sent only with the current question. Reloading clears the threads. Avoid sharing confidential information.

## Local preview

1. Install Python dependencies with `python -m pip install -r requirements.txt`.
2. Set `NVIDIA_API_KEY` in the environment of the server process. Replace any key shared in chat. The local server reads environment variables directly.
3. Run `npm run serve:tutor` and open [Orbit School](http://127.0.0.1:4173).
4. Run `python -B -m unittest discover -s tests -p test_tutor.py` for the server tests. The browser test in `npm run smoke` uses simulated responses and requires no API key.

The static `npm run serve` command only serves the built files.

## Hosting

For OBLICUM, push to `main` or run **Deploy Orbit Tutor and GitHub Pages** from the Actions tab. The workflow tests both parts, deploys the Python function to the dedicated Vercel project and checks a live Nemotron response before publishing the Pages artifact. The check uses one short model request per deployment.

GitHub Actions uses the public repository variables `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `TUTOR_API_URL`. The Vercel OIDC policy allows deployment from this repository's `.github/workflows/deploy.yml` on `main` only. The NVIDIA key stays in Vercel. After rotating it, rerun the workflow to pick up the new value. To temporarily publish only the local study guide, remove `TUTOR_API_URL` and rerun the workflow.

The Python function in `api/chat.py` handles `POST /api/chat`. For a Vercel preview set the private server environment variable `NVIDIA_API_KEY` and set `TUTOR_ORIGIN` to the exact browser origin, including the scheme and no path. For a same-origin preview that is the preview's own origin.

To use a separately hosted backend with GitHub Pages, set the function's `TUTOR_ORIGIN` to `https://pathanjafar.github.io`. Set the repository Actions **variable** `TUTOR_API_URL` to the HTTPS address of the function ending in `/api/chat`, then rebuild Pages. This address is public. Never put credentials in it. Without a backend address, GitHub Pages offers local study notes only.

The endpoint limits allowed models, input size, concurrent requests and request frequency per process. Browser origin checks alone do not authenticate callers. Before opening a paid endpoint to the public, enforce access controls and a shared usage budget at the gateway. Confirm that your NVIDIA access and chosen model are licensed for your deployment. The [MiniMax model card](https://build.nvidia.com/minimaxai/minimax-m3.1-flash/modelcard) specifies research and development use. The other model is [Nemotron 3 Nano Omni](https://build.nvidia.com/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning/modelcard).
