# Contacts

Find people and organizations in one Mac address book, check for duplicates and review changes before saving. Contacts requires Aides 0.8.1 or later and Apple host capability version 1 on the client and server. Each binding targets a specific Mac and Contacts source.

## Use Contacts

1. Add Contacts to an Area and choose the target Mac and a single address book. Approve system access on that Mac when prompted. Grant only the actions you need. Choose **Search** and **View selected contact details** for browsing, **Check for duplicate contacts** with **Create a contact** for new records, and **Update a selected contact** for edits.
2. Search by name or organization. Choose a matching row, then request the name, phone numbers or email addresses. If several entries look alike, verify their details before acting. A search never reads phone numbers, email addresses or notes.
3. For a new contact, enter a name or organization and optionally one email address and phone number. Review the duplicate candidates in this source. **Create separately** keeps existing records intact. Editing the draft invalidates the check.
4. To edit an existing contact, open the relevant field. Add a new entry or select the exact entry to replace. For a name or organization, change only the desired values. Clearing fields, merging and deleting records are unsupported.
5. Review the target and change before approving a write. A verified result confirms a local readback on the selected Mac. Other devices may still be waiting for synchronization.

Where available, choose **one email address** and an authorized Email draft or Calendar invitation preview in the same Area. The host checks the selection again before handing over that address. A preview does not add an attendee or send anything. Sending needs its own supported channel and approval. This package has no sending operation.

If the Mac is offline or locked, restore access on the same Mac. After a permission or binding change, confirm the source and select the contact again. Refresh stale records before editing. Check the address book and the host receipt after an interrupted save before attempting another change.

## Develop and test

Use Node.js 24.12 or later and the same components revision as CI.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Install only in a disposable debug workspace for local testing. Set AIDES_DEBUG_SERVER to an absolute debug AidesServer executable and run `node .aides-tools/cli/isolated.mts dist/contacts-1.0.0.zip` to verify installation, capability negotiation and removal without reading contacts. Production installation requires an official signed catalog recommendation.

The native panel uses the View's explicit actions and `ui.contacts.*` messages for selection, paging and review. A static page scan may report native-only labels as unused. Opening the page, typing or changing the language must leave the address book untouched.

Use synthetic contacts only. Verify two people with the same name, multiple addresses on one person, a changed record after selection, a duplicate draft edited after review, a denied write, revocation and an interrupted response. Test the handoff with an authorized draft destination, then change the address before confirming and verify that the stale selection fails. Keep sending disabled throughout. Inspect both languages and a partial third locale. For offline layout checks set AIDES_DESKTOP to the isolated debug executable and run the following command with each of normal, empty, denied and error.

~~~sh
node "$AIDES_COMPONENT_CLI" preview component views/contacts.json normal - zh-Hans
~~~
