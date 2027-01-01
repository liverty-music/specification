import importlib.util
import pathlib
import unittest

_spec = importlib.util.spec_from_file_location(
    "sweep_worktrees", pathlib.Path(__file__).with_name("sweep-worktrees.py"))
sweep = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sweep)


class RegenerableTest(unittest.TestCase):
    def test_the_build_of_every_pulumi_sdk_can_be_recreated(self):
        for path in ("sdks/posthog/bin/", "sdks/stripe/bin/", "sdks/stripe/bin/index.js"):
            with self.subTest(path):
                self.assertTrue(sweep.REGENERABLE.search(path))

    def test_the_store_binding_can_be_recreated(self):
        for path in ("openspec/.local/.gitignore", "openspec/.local/store-checkout.yaml"):
            with self.subTest(path):
                self.assertTrue(sweep.REGENERABLE.search(path))

    def test_the_output_of_vitest_can_be_recreated(self):
        for path in (".vitest/attachments/screenshot.png", ".vitest/blob/blob.json",
                     ".vitest-attachments/screenshot.png"):
            with self.subTest(path):
                self.assertTrue(sweep.REGENERABLE.search(path))

    def test_other_ignored_files_count_as_the_only_copy(self):
        for path in (".env", "tmp/notes.md", "sdks/stripe/notes.md",
                     "openspec/.local/", "openspec/.local/openspec-store/openspec/changes/x/tasks.md"):
            with self.subTest(path):
                self.assertFalse(sweep.REGENERABLE.search(path))


if __name__ == "__main__":
    unittest.main()
