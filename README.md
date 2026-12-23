# Contacts

Find people and organizations in one Mac address book, check for duplicates and review changes before saving. Contacts requires Aides 0.8.1 or later and Apple host capability version 1 on the client and server. Each binding targets a specific Mac and Contacts source.

## Develop and test

Use Node.js 24.12 or later and the same components revision as CI.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Install only in a disposable debug workspace for local testing. Set AIDES_DEBUG_SERVER to an absolute debug AidesServer executable and run `node .aides-tools/cli/isolated.mts dist/contacts-1.0.0.zip` to verify installation, capability negotiation and removal without reading contacts. Production installation requires an official signed catalog recommendation.
