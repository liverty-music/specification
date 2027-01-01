import pathlib
import tempfile
import unittest

import store_repositories


class NamesStoreTest(unittest.TestCase):
    def test_both_forms_of_the_store_line(self):
        for config in (
            "store: openspec-store\n",
            "# comment\nstore: openspec-store # the store\n",
            "store:\n  id: openspec-store\n  checkout: dedicated\n",
            "store:\n  checkout: dedicated\n  id: openspec-store\nskillsScope: project\n",
        ):
            with self.subTest(config):
                self.assertTrue(store_repositories.names_store(config, "openspec-store"))

    def test_other_configs(self):
        for config in (
            "schema: liverty-clean-arch\n",
            "store: openspec-store-2\n",
            "store:\n  id: another-store\n",
            "store:\n  checkout: dedicated\nother:\n  id: openspec-store\n",
        ):
            with self.subTest(config):
                self.assertFalse(store_repositories.names_store(config, "openspec-store"))


class ImplementingRepositoriesTest(unittest.TestCase):
    def test_only_the_siblings_that_use_the_store(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)
            (base / "specification" / ".openspec-store").mkdir(parents=True)
            (base / "specification" / ".openspec-store" / "store.yaml").write_text("version: 1\nid: openspec-store\n")
            for name, config in (("frontend", "store:\n  id: openspec-store\n  checkout: dedicated\n"),
                                 ("backend", "store: openspec-store\n"), ("other", "schema: spec-driven\n")):
                (base / name / "openspec").mkdir(parents=True)
                (base / name / "openspec" / "config.yaml").write_text(config)
            found = store_repositories.implementing_repositories(base / "specification")
            self.assertEqual([d.name for d in found], ["backend", "frontend"])


if __name__ == "__main__":
    unittest.main()
