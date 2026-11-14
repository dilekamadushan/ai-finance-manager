-- agent-service gets its own database and login. It can't connect to the accounting databases, so the only way
-- for the AI to reach the books is through accounting-mcp, which calls accounting-api.
CREATE ROLE agent_service LOGIN PASSWORD 'agent_service';
CREATE DATABASE agent OWNER agent_service;
CREATE DATABASE agent_test OWNER agent_service;
REVOKE CONNECT ON DATABASE accounting FROM PUBLIC;
REVOKE CONNECT ON DATABASE accounting_test FROM PUBLIC;
