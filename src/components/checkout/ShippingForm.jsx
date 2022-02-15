import React, { useState } from 'react';
import { validateShippingForm } from '../../utils/validators';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY',
];

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Shipping (5-7 days)', price: 0 },
  { id: 'expedited', label: 'Expedited Shipping (2-3 days)', price: 9.99 },
  { id: 'overnight', label: 'Overnight Shipping (1 day)', price: 24.99 },
];

const ShippingForm = ({ onSubmit, defaultValues }) => {
  const [form, setForm] = useState({
    fullName:        defaultValues?.fullName || '',
    email:           defaultValues?.email || '',
    phone:           defaultValues?.phone || '',
    address:         defaultValues?.address || '',
    apartment:       defaultValues?.apartment || '',
    city:            defaultValues?.city || '',
    state:           defaultValues?.state || '',
    zip:             defaultValues?.zip || '',
    country:         defaultValues?.country || 'US',
    shippingMethod:  defaultValues?.shippingMethod || 'standard',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { isValid, errors: validationErrors } = validateShippingForm(form);
    if (!isValid) {
      setErrors(validationErrors);
      // Focus first errored field
      const firstError = Object.keys(validationErrors)[0];
      document.getElementById(firstError)?.focus();
      return;
    }
    onSubmit(form);
  };

  const field = (id, label, type = 'text', props = {}) => (
    <div className="form-group">
      <label htmlFor={id}>{label} {props.required !== false && <span aria-hidden>*</span>}</label>
      <input
        id={id}
        name={id}
        type={type}
        value={form[id]}
        onChange={handleChange}
        className={errors[id] ? 'input-error' : ''}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        aria-invalid={!!errors[id]}
        {...props}
      />
      {errors[id] && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {errors[id]}
        </span>
      )}
    </div>
  );

  return (
    <form className="shipping-form" onSubmit={handleSubmit} noValidate>
      <h2>Shipping Address</h2>

      {field('fullName', 'Full Name', 'text', { autoComplete: 'name', required: true })}
      {field('email', 'Email Address', 'email', { autoComplete: 'email', required: true })}
      {field('phone', 'Phone Number', 'tel', { autoComplete: 'tel', required: false })}
      {field('address', 'Street Address', 'text', { autoComplete: 'street-address', required: true })}
      {field('apartment', 'Apt, Suite, Unit (optional)', 'text', { required: false })}

      <div className="form-row">
        {field('city', 'City', 'text', { autoComplete: 'address-level2', required: true })}

        <div className="form-group">
          <label htmlFor="state">State *</label>
          <select
            id="state"
            name="state"
            value={form.state}
            onChange={handleChange}
            className={errors.state ? 'input-error' : ''}
            aria-invalid={!!errors.state}
          >
            <option value="">Select state</option>
            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.state && (
            <span className="field-error" role="alert">{errors.state}</span>
          )}
        </div>

        {field('zip', 'ZIP Code', 'text', {
          autoComplete: 'postal-code', required: true,
          maxLength: 10, pattern: '\\d{5}(-\\d{4})?',
        })}
      </div>

      {/* Shipping Method */}
      <fieldset className="shipping-method-group">
        <legend>Shipping Method</legend>
        {SHIPPING_OPTIONS.map((opt) => (
          <label key={opt.id} className="shipping-option">
            <input
              type="radio"
              name="shippingMethod"
              value={opt.id}
              checked={form.shippingMethod === opt.id}
              onChange={handleChange}
            />
            <span className="option-label">{opt.label}</span>
            <span className="option-price">
              {opt.price === 0 ? 'FREE' : `$${opt.price.toFixed(2)}`}
            </span>
          </label>
        ))}
      </fieldset>

      <button type="submit" className="btn-continue">
        Continue to Payment →
      </button>
    </form>
  );
};

export default ShippingForm;
