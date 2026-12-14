/**
 * Hidden anti-spam fields every public form must include.
 * - `website` / `company`: honeypots (off-screen, tabIndex -1, autocomplete off)
 *
 * The timing check is sent separately as `form_elapsed_ms` by `useFormTimer()`,
 * because a build-time or device timestamp is unreliable.
 */
export function SpamFields() {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] top-[-9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Company
        <input type="text" name="company" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
