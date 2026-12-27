# Changelog

## Unreleased

### Added

- Preview the sync time and freshness of a sample Nextcloud address book in three widget sizes. Previewing never reads contacts or starts a sync.

### Upgrade

- Requires Aides 0.8.6 or later. Existing permissions and address book selections stay in place.

## 1.2.0

### Added

- Connect a separate Nextcloud address book and compare names and organizations before opening a phone number or email address.
- Check a draft for matching names and create a separate contact after review. Edit one field at a time in a writable book. System contacts stay read-only.
- Allow name and organization lookup with a local model or show the last authorized sync time in a widget. Each option needs separate approval.
- Recheck a chosen email address before opening a local draft or previewing an invitation. Nothing is sent.

### Upgrade

- Mac Contacts keeps its existing binding and permission choices. Choose a Nextcloud account and one book to enable CardDAV. No contacts are copied between sources.

## 1.1.0

### Added

- Compare people with the same name by organization in a temporary chat list after approving a search. Phone numbers, email addresses and notes stay out of the list.
- Choose a contact and a field separately to request details. This version requires Aides 0.8.3 or later.

## 1.0.0

### Added

- Search a selected Contacts source and read only the requested kind of detail.
- Review possible duplicates before creating a separate record. Append a value or replace one selected entry after checking its revision.
- Choose records in English or Simplified Chinese. Where supported, pass one selected email address to an authorized draft or invitation preview.
- Grant access to the View and agent separately. Creating or updating a contact requires review and may sync changes through the address book account.
