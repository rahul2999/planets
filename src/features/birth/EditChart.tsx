import { useRef, useState } from 'react';
import { Modal } from '../../components/Modal';
import { BirthForm } from './Home';
import type { Birth } from './birth';

export function EditChart({
  birth,
  saved,
  privateMode,
  save,
  apply,
  close,
}: {
  birth: Birth;
  saved: boolean;
  privateMode: boolean;
  save: (birth: Birth) => Promise<boolean>;
  apply: (birth: Birth) => void;
  close: () => void;
}) {
  const editor = useRef<HTMLFieldSetElement>(null);
  function revealError() {
    requestAnimationFrame(() =>
      editor.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' }),
    );
  }
  const [draft, update] = useState(birth);
  const [pending, wait] = useState(false);
  const [failed, fail] = useState(false);

  async function submit(next: Birth, temporary: boolean) {
    if (pending) return;
    if (temporary) {
      apply(next);
      close();
      return;
    }
    wait(true);
    fail(false);
    if (await save(next)) close();
    else {
      wait(false);
      fail(true);
      revealError();
    }
  }

  return (
    <Modal title="Edit chart" close={close}>
      <fieldset ref={editor} className="chart-editor" disabled={pending} onSubmitCapture={revealError}>
        <BirthForm
          birth={draft}
          update={(next) => {
            fail(false);
            update(next);
          }}
          preview={submit}
          editActions={
            <>
              {failed && (
                <p role="alert">Could not save. Try again or apply without saving and export a copy.</p>
              )}
              <p className="caption">
                {privateMode
                  ? 'This chart stays in your private session.'
                  : saved
                    ? 'Saving updates the existing chart in your library.'
                    : 'Saving adds this chart to your library on this device.'}
              </p>
              <div className="edit-buttons">
                <button type="submit" className="primary">
                  {pending ? 'Saving…' : saved ? 'Save changes' : 'Save'}
                </button>
                <button type="button" className="text-btn" onClick={close}>
                  Cancel
                </button>
              </div>
              <button type="submit" className="text-btn wide" value="temporary">
                Apply without saving
              </button>
            </>
          }
        />
      </fieldset>
    </Modal>
  );
}
