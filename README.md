# Contacts

## Overview

Contacts helps you find a person or organization in one Mac address book.
You choose which record to open and which details to read. Before saving a
change, you can check for duplicates and review exactly what will change.

## Features

- Search by name or organization. Results omit phone numbers, email addresses
  and notes.
- In chat, compare names and organizations from an approved search on the
  requesting device. The temporary list never opens a record or fetches more
  matches automatically.
- Select a match and request its name, phone numbers or email addresses.
- Review possible duplicates before creating a separate contact.
- Edit a name or organization, add a phone number or email address, or replace
  one selected entry. Contacts cannot clear fields, merge or delete records.
- Where available, pass one selected email address to an authorized Email
  draft or Calendar invitation preview in the same Area. Aides checks the
  address again first. A preview neither adds an attendee nor sends anything.

## Getting started

1. After installing Contacts, add it to an Area. In **Mac Contacts**,
   choose one Mac and the address book you want to search.
2. Approve Contacts access on that Mac. Enable search and detail lookup.
3. Enter a name or organization and choose **Search**. Check the organization
   before selecting a match, then request only the field you need.
4. For a write, review the target and changes before approving. A verified
   save means Aides read back the change on that Mac. Other devices may
   still be waiting for synchronization.

## Examples

**Search in chat.** Ask “Who named Alex Moon is in my Mac address book?”
Check the organization for each match. If two rows still look alike, open
Contacts and confirm the record before requesting a field. After the list
expires, request a new search to see current matches.

**Distinguish two people with the same name.** Search for Alex Moon. If both
Field Studio and Sky Studio appear, select the Sky Studio row to see that
person’s email addresses. To change just the second address, select it and
choose **Replace selected value**. Use **Add another** to keep both addresses.

**Check a new contact.** Choose **New contact**, enter a name or organization
and optionally one email address and one phone number. Choose **Check for
duplicates**. If the matches belong to different people, choose **Create
separately** to keep existing records intact. Check again after editing the draft.

## Requirements

Use Aides 0.8.3 or later with Apple host capability version 1 and chat
summary version 1 on both client and server. Each connection targets one Mac
and one Contacts source. If the Mac is locked or offline, restore access on that same Mac. Refresh stale
records before editing. After an interrupted save, check the address book and
the Aides receipt before making another change.

## Permissions

Grant macOS Contacts access on the selected Mac. The View and an authorized
agent can request the five actions below. Enable only the actions you need
for each caller. After changing access or the source, confirm the address
book and select the contact again.

- **Search Contacts by name or organization** and **View selected contact
  details** let you find a match and open one field at a time.
- **Check for duplicate contacts** and **Create a contact** let you review
  matches and save the checked draft.
- **Update a selected contact** lets you change a record after Aides checks
  its revision. Creates and updates can sync through the address book’s account.
- Sending requires a separate supported channel and approval. Contacts has
  no send action.

## Development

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

Install only in a disposable debug workspace for local testing. Set AIDES_DEBUG_SERVER to an absolute debug AidesServer executable and run `node .aides-tools/cli/isolated.mts dist/contacts-1.1.0.zip` to verify installation, capability negotiation and removal without reading contacts. Production installation requires an official signed catalog recommendation.

The native panel uses the View's explicit actions and `ui.contacts.*` messages for selection, paging and review. A static page scan may report native-only labels as unused. Opening the page, typing or changing the language must leave the address book untouched.

Use synthetic contacts only. Verify two people with the same name, multiple addresses on one person, a changed record after selection, a duplicate draft edited after review, a denied write, revocation and an interrupted response. Test the handoff with an authorized draft destination, then change the address before confirming and verify that the stale selection fails. Keep sending disabled throughout. Inspect both languages and a partial third locale. For offline layout checks set AIDES_DESKTOP to the isolated debug executable and run the following command with each of normal, empty, denied and error.

~~~sh
node "$AIDES_COMPONENT_CLI" preview component views/contacts.json normal - zh-Hans
~~~

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and the
[development checklist](AGENTS.md). Include a synthetic regression case,
permission changes, compatibility details and the verified ZIP digest in
your pull request. Update the [changelog](CHANGELOG.md) for user-visible changes.
Only the signed Aides catalog distributes official components. GitHub Release
notes describe changes and do not provide installation packages.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
