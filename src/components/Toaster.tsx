import { useCart } from '../lib/cart'

/** One live region for short confirmations. `inDialog` renders the copy that lives inside the cart drawer. */
export default function Toaster({ inDialog = false }: { inDialog?: boolean }) {
  const { toast, dismissToast, cartOpen } = useCart()
  const visible = inDialog ? cartOpen : !cartOpen
  return (
    <div className={`toaster ${inDialog ? 'toaster-in' : ''}`} role="status" aria-live="polite">
      {visible && toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.text}</span>
          {toast.action && (
            <button type="button" className="toast-action" onClick={() => { toast.action!.run(); dismissToast() }}>{toast.action.label}</button>
          )}
        </div>
      )}
    </div>
  )
}
