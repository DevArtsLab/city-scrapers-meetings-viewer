.PHONY: check

check:
	pnpm run lint
	pnpm run format:check
	pnpm run docs:schema:check
	pnpm run docs:drift:check
	pnpm run docs:links
	pnpm run build
