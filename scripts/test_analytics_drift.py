import importlib.util
import pathlib
import unittest

_spec = importlib.util.spec_from_file_location(
    "analytics_drift", pathlib.Path(__file__).with_name("analytics-drift.py"))
drift = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(drift)


class ReportTest(unittest.TestCase):
    def test_an_event_name_cannot_inject_markdown(self):
        body = drift.report({}, {"x` @someuser\n[link](http://evil)": 1}, {}, 0, 0)

        self.assertIn("- `x someuser[link](http://evil)` (1)", body)
        self.assertNotIn("@someuser", body)

    def test_junk_names_keep_the_body_within_githubs_limit(self):
        junk = {f"junk{i}" + "x" * 5000: 1 for i in range(1000)}

        body = drift.report({}, junk, {}, 0, 0)

        self.assertLess(len(body), 60_000)
        self.assertIn("- and 950 more", body)

    def test_the_catalogue_on_this_branch_is_readable(self):
        catalogue = drift.read_catalogue(drift.CATALOGUE.read_text(encoding="utf-8"))

        self.assertEqual(catalogue["user.created"], "active")
        self.assertNotIn("page.viewed", catalogue)


if __name__ == "__main__":
    unittest.main()
