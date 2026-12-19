"""Run with python -B -m unittest discover -s tests -p test_tutor.py."""
import json
import os
import threading
from http.server import ThreadingHTTPServer
from unittest import TestCase, mock

import requests
from api import chat


class TutorTests(TestCase):
    def test_request_keeps_roles_and_model_server_owned(self):
        payload = chat.build_payload({
            "question": "Why?", "model": "untrusted", "engine": "minimax", "context": "React",
            "history": [{"role": "system", "question": "When?", "answer": "After commit."}],
            "image": "data:image/png;base64,iVBORw0KGgo="})
        self.assertEqual(payload["model"], "minimaxai/minimax-m3.1-flash")
        self.assertTrue(payload["stream"])
        self.assertEqual(chat.build_payload({"question":"Hi"})["model"], chat.NEMOTRON)
        self.assertEqual(sum(m["role"] == "system" for m in payload["messages"]), 1)
        self.assertEqual(payload["messages"][-1]["content"][1]["type"], "image_url")

    def test_invalid_input(self):
        for data in (None, {}, {"question":"Hi","engine":"custom"}, {"question": " "}, {"question": "x"*4001},
                     {"question": "test", "history": [{}]},
                     {"question": "test", "image": "http://localhost/file"},
                     {"question": "test", "image": "data:image/png;base64,xyz"}):
            with self.assertRaises(ValueError):
                chat.build_payload(data)

    @mock.patch.dict(os.environ, NVIDIA_API_KEY="example", TUTOR_ORIGIN="https://school.example")
    @mock.patch.object(chat.requests, "post")
    def test_http_stream_and_origin(self, post):
        response = post.return_value.__enter__.return_value
        response.status_code = 200
        response.iter_lines.return_value = [
            b": keep-alive", b'data: {"choices":[{"delta":{"reasoning_content":"private"}}]}',
            b'data: {"choices":[{"delta":{"content":"Hello"}}]}',
            b'data: {"choices":[{"delta":{"content":"!"}}]}', b'data: [DONE]']
        with ThreadingHTTPServer(("127.0.0.1", 0), chat.handler) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                url = "http://127.0.0.1:%d/api/chat" % server.server_port
                def ask(origin):
                    return requests.request("POST", url, headers={"Origin": origin},
                                            json={"question":"Help"}, timeout=5)
                self.assertEqual(ask("https://wrong.example").status_code, 403)
                post.assert_not_called()
                result = ask("https://school.example")
                self.assertEqual(result.status_code, 200)
                self.assertEqual([json.loads(line) for line in result.iter_lines()],
                                 [{"text":"Hello"}, {"text":"!"}, {"done":True}])
                self.assertEqual(result.headers["Cache-Control"], "no-store")
                self.assertEqual(post.call_args.kwargs["headers"]["Authorization"],"Bearer example")
                response.status_code = 429
                self.assertEqual(ask("https://school.example").json(), {"error":"busy"})
            finally:
                server.shutdown()
                thread.join()
