.PHONY: all check restart start stop reload status pack

WLUA ?= wlua
LUACHECK ?= luacheck

all: check

check:
	$(LUACHECK) app --ignore 212/self --no-max-code-line-length

restart:
	$(WLUA) restart

status:
	@$(WLUA) status

start:
	$(WLUA) start

stop:
	$(WLUA) stop

reload:
	$(WLUA) reload

pack:
	docker build -t skynet-admin .
