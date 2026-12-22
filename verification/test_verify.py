"""Challenge the verification harness, not the product's declared outcomes."""
import hashlib
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

import verify


class HarnessTests(unittest.TestCase):
    def test_nested_suites_flatten(self):
        class Case(unittest.TestCase):
            def test_one(self): pass
            def test_two(self): pass
        suite = unittest.TestSuite([unittest.TestSuite([Case("test_one")]), Case("test_two")])
        self.assertEqual(len(verify.test_ids(suite)), 2)
        self.assertEqual(len(set(verify.test_ids(suite))), 2)

    def test_inventory_rejects_missing_unexpected_duplicate_zero(self):
        for expected, seen in [(["a","b"],["a"]), (["a"],["a","b"]),
                               (["a","a"],["a","a"]), (["a"],["a","a"]), ([],[])]:
            with self.subTest(expected=expected, seen=seen):
                with self.assertRaises(ValueError):
                    verify.exact_inventory(expected, seen, "tests")
        verify.exact_inventory(["a","b"], ["b","a"], "tests")

    def test_missing_and_outside_paths_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name in ("missing", "../outside", str(root / "absolute")):
                with self.assertRaises(ValueError):
                    verify.safe_file(root, name)

    def test_snapshot_exact_blob_and_tamper(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            p = root / "catalog.js"
            data = b"fixture\n"
            p.write_bytes(data)
            pin = hashlib.sha256(b"blob 8\0fixture\n").hexdigest()
            self.assertEqual(verify.input_fingerprints(root, {"catalog.js": pin}, True)
                             ["catalog.js"]["sha256"], hashlib.sha256(data).hexdigest())
            p.write_bytes(b"fixture\r\n")
            with self.assertRaises(ValueError):
                verify.input_fingerprints(root, {"catalog.js": pin}, True)
            self.assertNotEqual(verify.input_fingerprints(root, {"catalog.js": pin}, False)
                                ["catalog.js"]["observed_blob"], pin)

    def test_missing_pinned_asset_blocks(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                verify.input_fingerprints(Path(tmp), {"catalog.js": "0"*64}, True)

    def test_unittest_pass_fail_skip_and_zero(self):
        class Case(unittest.TestCase):
            def test_pass(self): pass
            def test_fail(self): self.fail("negative control")
            @unittest.skip("negative control")
            def test_skip(self): pass
            @unittest.expectedFailure
            def test_expected_failure(self): self.fail("negative control")
        for method, expected in [("test_pass", True), ("test_fail", False),
                                 ("test_skip", False), ("test_expected_failure", False)]:
            result = unittest.TestResult()
            Case(method).run(result)
            self.assertEqual(verify.check_core_result(result, 1), expected)
            self.assertFalse(verify.check_core_result(result, 2))
        self.assertFalse(verify.check_core_result(unittest.TestResult(), 0))

    def test_command_nonzero_and_logs(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            result = verify.run_command("negative", [sys.executable, "-c",
                                         "import sys;print('x');sys.stderr.write('y');sys.exit(3)"],
                                        root, root, 5)
            self.assertEqual(result["status"], "failed")
            self.assertEqual(result["exit_code"], 3)
            self.assertEqual(result["logs"]["stdout"]["sha256"],
                             hashlib.sha256((root / "negative.stdout.txt").read_bytes()).hexdigest())
            self.assertEqual((root / "negative.stderr.txt").read_bytes(), b"y")

    def test_command_pass_and_timeout(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.assertEqual(verify.run_command("positive", [sys.executable, "-c", "pass"],
                                               root, root, 5)["status"], "passed")
            self.assertEqual(verify.run_command("timeout", [sys.executable, "-c", "import time;time.sleep(5)"],
                                               root, root, 0.2)["status"], "timeout")

    def test_missing_executable_is_not_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            result = verify.run_command("missing", [str(root / "nonexistent")], root, root, 5)
            self.assertEqual(result["status"], "error")
            self.assertIsNone(result["exit_code"])


    def test_disposable_generated_artifact_and_unexpected_mutation(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "source"
            out = Path(tmp) / "out"
            root.mkdir(); out.mkdir()
            (root / "verification").mkdir()
            for name in ("verify.py", "manifest.json", "test_verify.py"):
                (root / "verification" / name).write_text("fixture", encoding="utf-8")
            (root / "source.txt").write_bytes(b"fixture")
            pins = {"source.txt": verify.git_blob(b"fixture", "0"*64)}
            config = {"baseline_inputs": pins, "generated_outputs": {"allowed": ["image.png"]}}
            inputs = verify.input_fingerprints(root, pins, True)
            with patch.object(verify, "ROOT", root):
                result = verify.run_isolated("allowed", [sys.executable, "-c",
                    "from pathlib import Path; Path('image.png').write_bytes(b'generated')"],
                    config, out, 5, inputs)
                self.assertEqual(result["status"], "passed")
                self.assertIn("image.png", result["generated_outputs"])
                self.assertFalse((root / "image.png").exists())
                result = verify.run_isolated("mutates", [sys.executable, "-c",
                    "from pathlib import Path; Path('source.txt').write_bytes(b'bad')"],
                    config, out, 5, inputs)
                self.assertEqual(result["status"], "failed")
                self.assertEqual((root / "source.txt").read_bytes(), b"fixture")
                result = verify.run_isolated("deletes", [sys.executable, "-c",
                    "from pathlib import Path; Path('source.txt').unlink()"],
                    config, out, 5, inputs)
                self.assertEqual(result["status"], "failed")


if __name__ == "__main__":
    unittest.main(verbosity=2)
