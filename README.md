# Contacts

## Overview

Contacts helps you find a person or organization in a selected Mac or Nextcloud address book.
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

- Search one Nextcloud book at a time. Phone numbers and email addresses
  require separate access. View all labels for the selected field without
  following links or loading external pictures.
- See the last successful sync time and a stale flag in an optional widget.
  This widget never lists people.

## Getting started

1. After installing Contacts, add it to an Area. In **Mac Contacts**,
   choose one Mac and the address book you want to search.
2. Approve Contacts access on that Mac. Enable search and detail lookup.
3. Enter a name or organization and choose **Search**. Check the organization
   before selecting a match, then request only the field you need.
4. For a write, review the target and changes before approving. A verified
   save means Aides read back the change on that Mac. Other devices may
   still be waiting for synchronization.

**Using Nextcloud instead.** Select **Nextcloud CardDAV** in Contacts.
Confirm your HTTPS instance including any port and deployment path. For
example, use `https://cloud.example/office`. Only allow private network
access for an instance you trust. Select the minimum scopes, then approve
in the browser on the initiating device within 20 minutes. Choose one
address book and bind it to the Area. Search by name or organization.
Empty searches make no lookup. Select a match, then choose phones or
emails explicitly. Do not paste passwords or login links into Aides.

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

**Change a work number in Nextcloud.** Check the account, book and
organization before opening phone numbers. Identify the number by label
and position. Use its one-based position and current value to replace
only that entry. Zero and a blank previous value append an entry. Review
the proposed value before approving. A verified save means a fresh read
matched the proposed card. If a conflict occurs, compare the latest
record with your draft before approving again. If the outcome is unknown,
look at the original book first. Do not repeat the save automatically.

## Requirements

Use Aides 0.8.3 or later with Apple host capability version 1 and chat
summary version 1 on both client and server. Each Mac connection targets one Mac
and one Contacts source. If the Mac is locked or offline, restore access on that same Mac. Refresh stale
records before editing. After an interrupted save, check the address book and
the Aides receipt before making another change.

Both host and client need service groups v1, ecosystem services v2,
service v1 and sync v1 for this package. Mac and Nextcloud connections
are independent. Nextcloud needs a reachable HTTPS server with a trusted
certificate, Login Flow v2, CardDAV and a readable address book. Hosting
fees or access limits depend on your provider. Writes require a writable
book with conditional PUT support. The [system address book](https://docs.nextcloud.com/server/stable/admin_manual/groupware/contacts.html)
is always read-only. An ambiguous vCard or a missing strong version can
prevent editing. Edit those records in Nextcloud.

## Permissions

For Mac Contacts, grant macOS Contacts access on the selected Mac. The View and an authorized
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

**Nextcloud permissions.** A Nextcloud app password may cover the
entire account. The workspace host stores it and enforces the selected
book and operations. Files and calendars require separate authorization.

- `card.read` allows name and organization searches and duplicate review.
  Search returns eight rows per page. Narrow queries with more than
  256 matches. Duplicate review checks the proposed name in this book,
  never phone or email equality. Review up to 16 matching rows before
  creating. It does not guarantee uniqueness.
- `card.phone` and `card.email` grant field access separately. The host
  reads a selected vCard on demand. `card.create` and `card.update`
  authorize reviewed creation and single-field edits. Changing a display
  name leaves the structured name intact. Labels, photos and extensions
  stay in the original card. No merge or deletion is available.
- `card.agent` requires separate local model permission. Only names and
  organizations appear in the answer. Cloud inference, indexing and
  automatic transfer to another service are disabled.
- `card.sync` lets an approved automation store version metadata, object
  keys and a checkpoint. Enable storage and background access separately.
  The widget reads only the time and freshness of an authorized result.
  Without one it stays empty.
- To disconnect, open Accounts, review the affected connections and
  confirm. Local access ends even if server revocation fails. If needed,
  revoke the app password in Nextcloud security settings. Reconnecting
  requires a fresh book selection. No migration or automatic grants occur.

## Development

Use Node.js 24.12 or later. For this local candidate set `AIDES_COMPONENT_CLI`
to `cli/index.mts` in a reviewed components checkout with service groups v1. Keep existing
CI pins until compatible public tools are available. For the released
baseline use the pinned CLI. Run the checks below from the repository root.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node "$AIDES_COMPONENT_CLI" test component test/fixtures/carddav.json
node "$AIDES_COMPONENT_CLI" publication check --version 1.2.0
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Install only in a disposable debug workspace for local testing. Set AIDES_DEBUG_SERVER to an absolute debug AidesServer executable and run `node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/contacts-1.2.0.zip` to verify installation, capability negotiation and removal without reading contacts. Production installation requires an official signed catalog recommendation.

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
