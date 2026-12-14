import { useEffect, useRef, useState } from 'react'
import { validatePost } from '../utils/posts'

const EMPTY_VALUES = { userId: '', title: '', body: '' }

/**
 * Formulario controlado reutilizable para crear y editar publicaciones.
 *
 * - `initialPost`: si existe, el formulario se precarga (modo edición).
 *   El componente padre le asigna una `key` distinta por publicación, así
 *   React lo vuelve a montar con los valores correctos al cambiar de publicación.
 * - `onSubmit(values)`: se llama solo si la validación es correcta.
 * - Si el envío falla, los datos escritos se conservan (el padre no desmonta el formulario).
 */
export default function PostForm({
  users,
  initialPost = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitError = null,
}) {
  const isEditing = Boolean(initialPost)
  const [values, setValues] = useState(() =>
    initialPost
      ? { userId: String(initialPost.userId), title: initialPost.title, body: initialPost.body }
      : EMPTY_VALUES,
  )
  const [errors, setErrors] = useState({})
  const userIdRef = useRef(null)
  const titleRef = useRef(null)
  const bodyRef = useRef(null)

  // Al abrir el formulario se lleva el foco al primer campo (y la vista hacia él).
  useEffect(() => {
    userIdRef.current?.focus()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    // Al corregir un campo se oculta su error.
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return // evita envíos duplicados

    const validationErrors = validatePost(values, users)
    setErrors(validationErrors)

    const invalidRefs = [
      validationErrors.userId && userIdRef,
      validationErrors.title && titleRef,
      validationErrors.body && bodyRef,
    ].filter(Boolean)
    if (invalidRefs.length > 0) {
      invalidRefs[0].current?.focus() // foco en el primer campo con error
      return // no se realiza ninguna petición si hay errores
    }

    onSubmit({
      userId: Number(values.userId),
      title: values.title.trim(),
      body: values.body.trim(),
    })
  }

  const prefix = isEditing ? `edit-${initialPost.id}` : 'create'
  const fieldId = (name) => `${prefix}-${name}`

  return (
    <form className="card post-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <h2 className="post-form__title">{isEditing ? 'Editar publicación' : 'Crear publicación'}</h2>
      <p className="muted">Todos los campos son obligatorios.</p>

      <div className="form-field">
        <label htmlFor={fieldId('userId')}>Autor</label>
        <select
          id={fieldId('userId')}
          name="userId"
          ref={userIdRef}
          value={values.userId}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.userId)}
          aria-describedby={errors.userId ? fieldId('userId-error') : undefined}
          disabled={isSubmitting}
        >
          <option value="">Selecciona un autor</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
        {errors.userId && (
          <p id={fieldId('userId-error')} className="form-field__error">
            {errors.userId}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor={fieldId('title')}>Título</label>
        <input
          id={fieldId('title')}
          name="title"
          type="text"
          ref={titleRef}
          value={values.title}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? fieldId('title-error') : undefined}
          disabled={isSubmitting}
        />
        {errors.title && (
          <p id={fieldId('title-error')} className="form-field__error">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor={fieldId('body')}>Contenido</label>
        <textarea
          id={fieldId('body')}
          name="body"
          rows={5}
          ref={bodyRef}
          value={values.body}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? fieldId('body-error') : undefined}
          disabled={isSubmitting}
        />
        {errors.body && (
          <p id={fieldId('body-error')} className="form-field__error">
            {errors.body}
          </p>
        )}
      </div>

      {submitError && (
        <p className="form-field__error form-field__error--block" role="alert">
          {submitError}
        </p>
      )}

      <div className="post-form__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Crear publicación'}
        </button>
      </div>
    </form>
  )
}
