import { fixture, html, nextFrame } from '@open-wc/testing';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { vi } from 'vitest';
import './dialog';
import type { Dialog } from './dialog';
import './dialog-header';
import './dialog-footer';
import '../close-control';

describe('dialog-box', () => {
  beforeEach(async () => {
    await Promise.all([
      customElements.whenDefined('dialog-box'),
      customElements.whenDefined('close-control-box'),
    ]);
  });

  it('uses native dialog element', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open>
        <p>Content</p>
      </dialog-box>
    `);

    const dialog = element.shadowRoot?.querySelector('dialog');
    expect(dialog).to.exist;
    expect(dialog?.open).to.be.true;
  });

  it('emits close on close control interaction', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open>
        <p>Content</p>
        <close-control-box slot="close-control" label="Close"></close-control-box>
      </dialog-box>
    `);

    const closeEvents: Event[] = [];
    element.addEventListener('close', (event) => closeEvents.push(event));

    const closeButton = element.querySelector('close-control-box');
    const buttonEl = closeButton?.shadowRoot?.querySelector('button');
    buttonEl?.click();

    expect(closeEvents).to.have.length(1);
    expect(closeEvents[0].target).to.equal(element);
    expect(element.hasAttribute('hidden')).to.be.true;
  });

  it('allows Escape cancellation even when backdrop closing is disabled', async () => {
    for (const noBackdropClose of [false, true]) {
      const element = await fixture<Dialog>(html`
        <dialog-box open ?no-backdrop-close=${noBackdropClose}></dialog-box>
      `);
      const dialog = element.shadowRoot?.querySelector('dialog');
      const cancelEvent = new Event('cancel', { cancelable: true });
      dialog?.dispatchEvent(cancelEvent);
      expect(cancelEvent.defaultPrevented).to.be.false;
    }
  });

  it('closes on a backdrop click by default', async () => {
    const element = await fixture<Dialog>(html`<dialog-box open></dialog-box>`);
    const dialog = element.shadowRoot?.querySelector('dialog');
    const closeEvents: Event[] = [];
    element.addEventListener('close', (event) => closeEvents.push(event));

    dialog?.click();

    expect(element.open).to.be.false;
    expect(closeEvents).to.have.length(1);
  });

  it('keeps the dialog open on backdrop clicks when no-backdrop-close is set', async () => {
    const element = await fixture<Dialog>(html`<dialog-box open no-backdrop-close></dialog-box>`);
    const dialog = element.shadowRoot?.querySelector('dialog');

    dialog?.click();

    expect(element.open).to.be.true;
  });

  it('does not treat content clicks as backdrop clicks', async () => {
    const element = await fixture<Dialog>(html`<dialog-box open><p>Content</p></dialog-box>`);

    element.querySelector('p')?.click();

    expect(element.open).to.be.true;
  });

  it('is named by its heading, not by the close control', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open>
        <dialog-header-box slot="header">
          <h2>Invite <em>team</em> member</h2>
          <p>Optional note</p>
        </dialog-header-box>
        <close-control-box slot="close-control" label="Close dialog"></close-control-box>
      </dialog-box>
    `);
    const dialog = element.shadowRoot?.querySelector('dialog');
    expect(dialog?.getAttribute('aria-label')).to.equal('Invite team member');

    const heading = element.querySelector('h2') as HTMLElement;
    expect(dialog?.ariaLabelledByElements).to.deep.equal([heading]);

    // An explicit label wins, unless it is blank.
    element.label = 'Invitation';
    await element.updateComplete;
    expect(dialog?.getAttribute('aria-label')).to.equal('Invitation');
    expect(dialog?.ariaLabelledByElements).to.equal(null);
    element.label = ' ';
    await element.updateComplete;
    expect(dialog?.getAttribute('aria-label')).to.equal('Invite team member');
    expect(dialog?.ariaLabelledByElements).to.deep.equal([heading]);
  });

  it.each([
    ['hidden with CSS', '<h2 style="visibility: hidden">Old</h2>'],
    ['hidden from assistive technology', '<h2 aria-hidden="TRUE">Old</h2>'],
    ['with another role', '<h2 role="tab">Old</h2>'],
  ])('is not named by a heading %s', async (_, other) => {
    const element = await fixture<Dialog>(html`
      <dialog-box open>
        <dialog-header-box slot="header">
          ${unsafeHTML(other)}
          <h2>Invite member</h2>
        </dialog-header-box>
      </dialog-box>
    `);
    const dialog = element.shadowRoot?.querySelector('dialog');
    expect(dialog?.getAttribute('aria-label')).to.equal('Invite member');
  });

  it('follows a heading that changes while open', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open>
        <dialog-header-box slot="header"><h2>Loading</h2></dialog-header-box>
      </dialog-box>
    `);
    const dialog = element.shadowRoot?.querySelector('dialog');
    const heading = element.querySelector('h2') as HTMLElement;

    heading.firstChild!.nodeValue = 'Edit member';
    await nextFrame();
    expect(dialog?.getAttribute('aria-label')).to.equal('Edit member');

    const replacement = document.createElement('h3');
    replacement.textContent = 'Remove member';
    heading.replaceWith(replacement);
    await nextFrame();
    expect(dialog?.getAttribute('aria-label')).to.equal('Remove member');
    expect(dialog?.ariaLabelledByElements).to.deep.equal([replacement]);

    const next = document.createElement('h3');
    next.textContent = 'Archive member';
    replacement.after(next);
    // jsdom has no layout.
    replacement.checkVisibility = () => false;
    replacement.className = 'desktop-only';
    await nextFrame();
    expect(dialog?.getAttribute('aria-label')).to.equal('Archive member');

    replacement.checkVisibility = () => true;
    window.dispatchEvent(new Event('resize'));
    expect(dialog?.getAttribute('aria-label')).to.equal('Remove member');
  });

  it('can be constructed on a server, which has no MutationObserver', () => {
    const DialogBox = customElements.get('dialog-box') as typeof Dialog;
    const { MutationObserver } = globalThis;
    vi.stubGlobal('MutationObserver', undefined);
    try {
      expect(new DialogBox().open).to.be.false;
    } finally {
      vi.stubGlobal('MutationObserver', MutationObserver);
    }
  });

  it('takes an explicit name', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open label="Image preview"><p>Content</p></dialog-box>
    `);
    const dialog = element.shadowRoot?.querySelector('dialog');
    expect(dialog?.getAttribute('aria-label')).to.equal('Image preview');

    element.label = '';
    await element.updateComplete;
    expect(dialog?.hasAttribute('aria-label')).to.be.false;
  });

  it('falls back to header content that has no heading', async () => {
    const element = await fixture<Dialog>(html`
      <dialog-box open><span slot="header">Settings</span></dialog-box>
    `);
    const dialog = element.shadowRoot?.querySelector('dialog');
    expect(dialog?.getAttribute('aria-label')).to.equal('Settings');
    expect(dialog?.ariaLabelledByElements).to.equal(null);

    const header = element.querySelector('span') as HTMLElement;
    header.setAttribute('role', 'heading');
    await nextFrame();
    expect(dialog?.ariaLabelledByElements).to.deep.equal([header]);
  });
});
