"""Which repositories use this OpenSpec store.

A repository uses the store when the `store:` of its `openspec/config.yaml` names it, in either form:

    store: openspec-store

    store:
      id: openspec-store
      checkout: dedicated
"""
import pathlib
import re


def store_id(store):
    return re.search(r"^id:\s*(\S+)", (store / ".openspec-store" / "store.yaml").read_text(), re.M).group(1)


def names_store(config, sid):
    value = rf"{re.escape(sid)}[ \t]*(?:#.*)?$"
    return bool(re.search(rf"^store:[ \t]*{value}", config, re.M)
                or re.search(rf"^store:[ \t]*(?:#.*)?\n(?:[ \t]+.*\n)*?[ \t]+id:[ \t]*{value}", config, re.M))


def implementing_repositories(store: pathlib.Path):
    """The checkouts beside the store's main checkout `store` that use it, in name order."""
    sid = store_id(store)
    configs = [(d, d / "openspec" / "config.yaml") for d in sorted(store.parent.iterdir()) if d != store]
    return [d for d, config in configs if config.is_file() and names_store(config.read_text(), sid)]
