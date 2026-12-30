import { html, LitElement, unsafeCSS } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { nameOverlay } from '../common/overlay-name';
import { slotStyleService } from '../common/slot-style';
import './drawer-header';
import hostStyles from './drawer.host.scss?inline';
import slotStyles from './drawer.slot.scss?inline';

export type DrawerPlacement = 'right' | 'left' | 'top' | 'bottom';

export const DrawerBox = 'drawer-box';

/**
 * Slide-over drawer panel.
 * @slot - Default slot content.
 * @slot actions - Optional action controls.
 * @slot close-control - Optional close control (typically `<close-control-box>`).
 * @slot heading - Heading content.
 * @csspart body - Body region.
 * @csspart close - Close control wrapper.
 * @csspart footer - Footer region.
 * @csspart header - Header region.
 * @csspart panel - Drawer panel surface.
 * @fires close - Fired when the component requests to close (bubbles, composed).
 */
@customElement(DrawerBox)
export class Drawer extends LitElement {
  static override styles = unsafeCSS(hostStyles);

  /** Whether the overlay is open. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** When true, backdrop clicks do not close the overlay. */
  @property({ type: Boolean, reflect: true, attribute: 'no-backdrop-close' })
  public noBackdropClose = false;
  /** Accessible name for a drawer without a visible heading. Overrides the heading when both are set. */
  @property({ type: String }) public label = '';
  /** Placement of the drawer. */
  @property({ type: String, reflect: true }) public placement: DrawerPlacement = 'right';
  @state() private hasHeading = false;
  @state() private hasActions = false;
  @state() private hasCloseControl = false;

  @query('dialog') private dialogElement?: HTMLDialogElement;
  @query('slot[name="heading"]') private headingSlot?: HTMLSlotElement;
  // @query('slot[name="actions"]') private actionsSlot?: HTMLSlotElement;
  @query('slot[name="close-control"]') private closeSlot?: HTMLSlotElement;
  private programmaticClose = false;

  override connectedCallback() {
    super.connectedCallback();
    this.hidden = !this.open;
    slotStyleService.setSlotStyles({
      target: this,
      styles: slotStyles,
      name: DrawerBox,
    });
    this.syncInitialSlotPresence();
  }

  override render() {
    return html`
      <dialog
        @close=${this.handleNativeClose}
        @click=${this.handleDialogClick}
      >
        <aside class="drawer-box__panel" part="panel" role="complementary">
          <div
            class="drawer-box__section--header"
            part="header"
            ?hidden=${!this.hasHeading && !this.hasCloseControl}
          >
            <slot name="heading" @slotchange=${this.onHeadingSlotChange}></slot>
            <div class="drawer-box__close" part="close" ?hidden=${!this.hasCloseControl}>
              <slot
                name="close-control"
                @slotchange=${this.onCloseSlotChange}
                @close=${this.handleSlottedClose}
                @click=${this.handleCloseClick}
              ></slot>
            </div>
          </div>
          <div class="drawer-box__section--body" part="body">
            <slot></slot>
          </div>
          ${this.hasActions
            ? html`<div class="drawer-box__section--footer" part="footer">
                <slot name="actions" @slotchange=${this.onActionsSlotChange}></slot>
              </div>`
            : html`<slot name="actions" hidden @slotchange=${this.onActionsSlotChange}></slot>`}
        </aside>
      </dialog>
    `;
  }

  private emitClose() {
    this.dispatchEvent(
      new CustomEvent<void>('close', {
        bubbles: true,
        composed: true,
      })
    );
  }

  private handleCloseRequest() {
    this.programmaticClose = true;
    if (this.dialogElement?.open) {
      this.dialogElement.close();
    }
    if (this.open) {
      this.open = false;
    }
    this.hidden = true;
    this.emitClose();
  }

  private handleDialogClick(event: MouseEvent) {
    if (event.target !== event.currentTarget || this.noBackdropClose) {
      return;
    }
    this.handleCloseRequest();
  }

  private handleSlottedClose(event: Event) {
    event.stopPropagation();
  }

  private handleNativeClose() {
    if (this.programmaticClose) {
      this.programmaticClose = false;
      return;
    }
    if (this.open) {
      this.open = false;
    }
    this.hidden = true;
    this.emitClose();
  }

  private onHeadingSlotChange(event: Event) {
    const slot = event.target as HTMLSlotElement;
    const hasHeading = slot.assignedElements({ flatten: true }).length > 0;
    this.applyHeadingPresence(hasHeading);
    this.syncName();
  }

  private syncName() {
    nameOverlay(this.dialogElement, this.headingSlot, this.label);
  }

  private onActionsSlotChange(event: Event) {
    const slot = event.target as HTMLSlotElement;
    const hasActions = slot.assignedElements({ flatten: true }).length > 0;
    this.applyActionsPresence(hasActions);
  }

  private onCloseSlotChange(event: Event) {
    this.syncClosePresence(event.target as HTMLSlotElement);
  }

  private syncClosePresence(slot?: HTMLSlotElement | null) {
    const target = slot ?? this.closeSlot;
    const hasClose = (target?.assignedElements({ flatten: true }).length ?? 0) > 0;
    this.applyClosePresence(hasClose);
  }

  private handleCloseClick() {
    this.handleCloseRequest();
  }

  override updated(changed: Map<string, unknown>): void {
    this.syncName();
    if (changed.has('open') && this.dialogElement) {
      if (this.open && !this.dialogElement.open) {
        this.hidden = false;
        this.dialogElement.showModal();
        this.updateComplete.then(() => this.syncClosePresence(this.closeSlot));
      } else if (!this.open && this.dialogElement.open) {
        this.dialogElement.close();
        this.hidden = true;
      }
    }
  }

  private syncInitialSlotPresence() {
    this.applyHeadingPresence(this.hasLightDomSlot('heading'));
    this.applyActionsPresence(this.hasLightDomSlot('actions'));
    this.applyClosePresence(this.hasLightDomSlot('close-control'));
  }

  private hasLightDomSlot(name: string): boolean {
    return Array.from(this.children).some((child) => (child as HTMLElement).slot === name);
  }

  private applyHeadingPresence(present: boolean) {
    if (this.hasHeading !== present) {
      this.hasHeading = present;
    }
  }

  private applyActionsPresence(present: boolean) {
    if (this.hasActions !== present) {
      this.hasActions = present;
    }
  }

  private applyClosePresence(present: boolean) {
    if (this.hasCloseControl !== present) {
      this.hasCloseControl = present;
    }
    if (this.hasAttribute('has-close-control') !== present) {
      this.toggleAttribute('has-close-control', present);
    }
  }
}
