import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';

import { EntityArtifactDialog } from '@/components/artifact/entity-artifact-dialog';

const tabs = [
  { value: 'summary', label: 'Summary', content: <div>Summary body</div> },
  { value: 'notes', label: 'Notes', content: <div>Notes body</div> },
];

function Harness() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button">Outside before</button>
      <button type="button" onClick={() => setOpen(true)}>
        Open artifact dialog
      </button>
      <button type="button">Outside after</button>

      <EntityArtifactDialog
        open={open}
        title="Artifact review"
        subtitle="Shared shell"
        meta={<span>Meta rail</span>}
        tabs={tabs}
        rail={<div>Rail content</div>}
        actions={<button type="button">Save</button>}
        onOpenChange={setOpen}
      />
    </div>
  );
}

test('renders a centered artifact shell with a sticky header outside the scroll viewport', async () => {
  const user = userEvent.setup();

  render(<Harness />);

  await user.click(screen.getByRole('button', { name: /open artifact dialog/i }));

  const dialog = screen.getByRole('dialog', { name: 'Artifact review' });
  const header = within(dialog).getByRole('heading', { name: 'Artifact review' }).closest('header');
  const canvasViewport = dialog.querySelectorAll('[data-slot="scroll-area-viewport"]')[0];

  expect(dialog).toBeInTheDocument();
  expect(dialog).toHaveClass('fixed');
  expect(dialog).toHaveClass('left-1/2');
  expect(dialog).toHaveClass('top-1/2');
  expect(dialog).toHaveClass('-translate-x-1/2');
  expect(dialog).toHaveClass('-translate-y-1/2');
  expect(canvasViewport).toBeTruthy();
  expect(header).not.toBeNull();
  expect(canvasViewport).not.toContainElement(header as HTMLElement);
  expect(header).toHaveClass('sticky');

  canvasViewport?.dispatchEvent(new Event('scroll', { bubbles: true }));

  expect(within(dialog).getByText('Artifact review')).toBeInTheDocument();
  expect(within(dialog).getByText('Summary body')).toBeInTheDocument();
  expect(within(dialog).getByText('Rail content')).toBeInTheDocument();
});

test('closes on escape', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();

  function EscapeHarness() {
    const [open, setOpen] = useState(true);

    return (
      <EntityArtifactDialog
        open={open}
        title="Artifact review"
        subtitle="Shared shell"
        meta={<span>Meta rail</span>}
        tabs={tabs}
        rail={<div>Rail content</div>}
        actions={<button type="button">Save</button>}
        onOpenChange={(next) => {
          onOpenChange(next);
          setOpen(next);
        }}
      />
    );
  }

  render(<EscapeHarness />);

  await user.keyboard('{Escape}');
  expect(onOpenChange).toHaveBeenCalled();
  expect(onOpenChange.mock.calls[0]?.[0]).toBe(false);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('calls onOpenChange(false) from the close button', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();

  render(
    <EntityArtifactDialog
      open
      title="Artifact review"
      subtitle="Shared shell"
      meta={<span>Meta rail</span>}
      tabs={tabs}
      rail={<div>Rail content</div>}
      actions={<button type="button">Save</button>}
      onOpenChange={onOpenChange}
    />,
  );

  await user.click(screen.getByRole('button', { name: /close/i }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test('closes when the artifact backdrop is clicked', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();

  function BackdropHarness() {
    const [open, setOpen] = useState(true);

    return (
      <EntityArtifactDialog
        open={open}
        title="Artifact review"
        subtitle="Shared shell"
        meta={<span>Meta rail</span>}
        tabs={tabs}
        rail={<div>Rail content</div>}
        actions={<button type="button">Save</button>}
        onOpenChange={(next) => {
          onOpenChange(next);
          setOpen(next);
        }}
      />
    );
  }

  render(<BackdropHarness />);

  await user.click(document.querySelector('.artifact-surface-overlay') as HTMLElement);
  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
