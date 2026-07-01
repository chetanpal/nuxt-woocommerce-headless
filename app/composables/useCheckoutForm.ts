// Data-driven checkout form composable
// Adding a new field = adding one entry to the FIELD_SECTIONS config below

export interface CheckoutFieldConfig {
  name: string
  label: string
  type: 'text' | 'email' | 'tel' | 'select'
  autocomplete: string
  placeholder?: string
  required?: boolean
  half?: boolean        // half-width in grid (true = 50%, false = full row)
  optional?: boolean    // shows "(optional)" label suffix
  options?: { value: string; label: string }[]
  validate?: (value: string) => string  // return error message or ''
}

export interface CheckoutSection {
  id: string
  number: string
  title: string
  fields: CheckoutFieldConfig[]
  grid?: boolean  // use 2-column grid layout
}

export interface WcCountry {
  code: string
  name: string
  states: { code: string; name: string }[]
}

// ── Validation helpers ────────────────────────────────────────
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRegex = /^[+\d\s()-]{7,20}$/

function requiredValidator(label: string) {
  return (v: string) => v.trim() ? '' : `${label} is required`
}

// ── Static sections config ───────────────────────────────────
// Country and state fields are built dynamically in the composable
const CONTACT_SECTION: CheckoutSection = {
  id: 'contact',
  number: '01',
  title: 'Contact',
  fields: [
    {
      name: 'email',
      label: 'Email address',
      type: 'email',
      autocomplete: 'email',
      placeholder: 'your@email.com',
      required: true,
      validate: (v) => {
        if (!v.trim()) return 'Email is required'
        if (!emailRegex.test(v)) return 'Enter a valid email'
        return ''
      },
    },
    {
      name: 'phone',
      label: 'Phone',
      type: 'tel',
      autocomplete: 'tel',
      placeholder: '+1 (555) 000-0000',
      required: true,
      validate: (v) => {
        if (!v.trim()) return 'Phone is required'
        if (!phoneRegex.test(v)) return 'Enter a valid phone number'
        return ''
      },
    },
  ],
}

// ── Composable ────────────────────────────────────────────────
export function useCheckoutForm() {
  // Fetch countries from WooCommerce
  const countries = ref<WcCountry[]>([])
  const countriesLoaded = ref(false)

  async function loadCountries() {
    if (countriesLoaded.value) return
    try {
      const data = await $fetch<WcCountry[]>('/api/wc/countries', { timeout: 10000 })
      countries.value = data
    }
    catch (err) {
      console.error('[checkout] Failed to load countries:', err)
      // Fallback — at minimum US/GB so form is usable
      countries.value = [
        { code: 'US', name: 'United States', states: [] },
        { code: 'GB', name: 'United Kingdom', states: [] },
      ]
    }
    finally {
      countriesLoaded.value = true
    }
  }

  // Country options for the select dropdown
  const countryOptions = computed(() =>
    countries.value.map(c => ({ value: c.code, label: c.name })),
  )

  // States for the currently selected country
  const statesForCountry = computed(() => {
    const country = countries.value.find(c => c.code === form.country)
    return country?.states || []
  })

  const stateOptions = computed(() =>
    statesForCountry.value.map(s => ({ value: s.code, label: s.name })),
  )

  const hasStates = computed(() => stateOptions.value.length > 0)

  // Build the shipping section dynamically (country + state depend on WC data)
  const shippingSection = computed<CheckoutSection>(() => {
    const stateField: CheckoutFieldConfig = hasStates.value
      ? {
          name: 'state',
          label: 'State / Province',
          type: 'select',
          autocomplete: 'address-level1',
          required: true,
          half: true,
          options: stateOptions.value,
          validate: requiredValidator('State / Province'),
        }
      : {
          name: 'state',
          label: 'State / Province',
          type: 'text',
          autocomplete: 'address-level1',
          placeholder: 'NY',
          optional: true,
          half: true,
        }

    return {
      id: 'shipping',
      number: '02',
      title: 'Shipping address',
      grid: true,
      fields: [
        {
          name: 'firstName',
          label: 'First name',
          type: 'text',
          autocomplete: 'given-name',
          placeholder: 'Jane',
          required: true,
          half: true,
          validate: requiredValidator('First name'),
        },
        {
          name: 'lastName',
          label: 'Last name',
          type: 'text',
          autocomplete: 'family-name',
          placeholder: 'Doe',
          required: true,
          half: true,
          validate: requiredValidator('Last name'),
        },
        {
          name: 'address',
          label: 'Address',
          type: 'text',
          autocomplete: 'street-address',
          placeholder: '123 Example Street',
          required: true,
          validate: requiredValidator('Address'),
        },
        {
          name: 'address2',
          label: 'Apartment, suite, etc.',
          type: 'text',
          autocomplete: 'address-line2',
          placeholder: 'Apt 4B',
          optional: true,
        },
        {
          name: 'city',
          label: 'City',
          type: 'text',
          autocomplete: 'address-level2',
          placeholder: 'New York',
          required: true,
          half: true,
          validate: requiredValidator('City'),
        },
        stateField,
        {
          name: 'postcode',
          label: 'Postcode / ZIP',
          type: 'text',
          autocomplete: 'postal-code',
          placeholder: '10001',
          required: true,
          half: true,
          validate: requiredValidator('Postcode'),
        },
        {
          name: 'country',
          label: 'Country / Region',
          type: 'select',
          autocomplete: 'country',
          required: true,
          half: true,
          options: countryOptions.value,
          validate: requiredValidator('Country'),
        },
      ],
    }
  })

  // Combined sections (reactive — state field type changes with country)
  const sections = computed<CheckoutSection[]>(() => [
    CONTACT_SECTION,
    shippingSection.value,
  ])

  // All field names (union of all sections for reactive init)
  const allFieldNames = [
    ...CONTACT_SECTION.fields.map(f => f.name),
    'country', 'firstName', 'lastName', 'address', 'address2', 'city', 'state', 'postcode',
  ]

  // ── Form state ───────────────────────────────────────────────
  const formDefaults: Record<string, string> = {}
  const errorDefaults: Record<string, string> = {}
  const touchedDefaults: Record<string, boolean> = {}
  for (const name of allFieldNames) {
    formDefaults[name] = ''
    errorDefaults[name] = ''
    touchedDefaults[name] = false
  }

  const form = reactive<Record<string, string>>(formDefaults)
  const errors = reactive<Record<string, string>>(errorDefaults)
  const touched = reactive<Record<string, boolean>>(touchedDefaults)

  // Set default country once countries load
  watch(countryOptions, (opts) => {
    if (opts.length && !form.country) {
      form.country = opts[0].value
    }
  })

  // Reset state when country changes (states list changes)
  watch(() => form.country, () => {
    form.state = hasStates.value && stateOptions.value.length > 0
      ? stateOptions.value[0].value
      : ''
    errors.state = ''
    touched.state = false
  })

  // ── Validation ───────────────────────────────────────────────
  function getValidator(name: string): ((v: string) => string) | undefined {
    for (const section of sections.value) {
      const field = section.fields.find(f => f.name === name)
      if (field?.validate) return field.validate
    }
    return undefined
  }

  function validateField(name: string): string {
    const fn = getValidator(name)
    return fn ? fn(form[name] || '') : ''
  }

  function onBlur(name: string) {
    touched[name] = true
    errors[name] = validateField(name)
  }

  function onInput(name: string, value: string) {
    form[name] = value
    if (touched[name]) {
      errors[name] = validateField(name)
    }
  }

  function validateAll(): boolean {
    let valid = true
    for (const section of sections.value) {
      for (const field of section.fields) {
        if (field.validate) {
          touched[field.name] = true
          errors[field.name] = validateField(field.name)
          if (errors[field.name]) valid = false
        }
      }
    }
    return valid
  }

  /** Build WC-compatible billing address from form state */
  function toBillingAddress() {
    return {
      first_name: (form.firstName || '').trim(),
      last_name: (form.lastName || '').trim(),
      address_1: (form.address || '').trim(),
      address_2: (form.address2 || '').trim(),
      city: (form.city || '').trim(),
      state: (form.state || '').trim(),
      postcode: (form.postcode || '').trim(),
      country: form.country || '',
      email: (form.email || '').trim(),
      phone: (form.phone || '').trim(),
    }
  }

  /** Build WC-compatible shipping address from form state */
  function toShippingAddress() {
    const billing = toBillingAddress()
    return {
      first_name: billing.first_name,
      last_name: billing.last_name,
      address_1: billing.address_1,
      address_2: billing.address_2,
      city: billing.city,
      state: billing.state,
      postcode: billing.postcode,
      country: billing.country,
    }
  }

  // Track whether we've already prefilled to avoid overwriting user edits
  const _prefilled = ref(false)

  /** Pre-fill form from a logged-in customer's saved data */
  function prefillFromCustomer(customer: {
    email?: string
    first_name?: string
    last_name?: string
    billing?: Record<string, string>
    shipping?: Record<string, string>
  }) {
    if (_prefilled.value) return
    _prefilled.value = true

    // Prefer billing address (has email + phone), fall back to shipping
    const addr = customer.billing || customer.shipping || {}

    if (customer.email) form.email = customer.email
    if (addr.phone) form.phone = addr.phone
    form.firstName = addr.first_name || customer.first_name || ''
    form.lastName = addr.last_name || customer.last_name || ''
    if (addr.address_1) form.address = addr.address_1
    if (addr.address_2) form.address2 = addr.address_2
    if (addr.city) form.city = addr.city
    if (addr.postcode) form.postcode = addr.postcode

    // Set country first (triggers watcher that resets state),
    // then set state on nextTick so it persists after the watcher
    if (addr.country) form.country = addr.country
    if (addr.state) {
      nextTick(() => {
        form.state = addr.state
      })
    }
  }

  return {
    form,
    errors,
    touched,
    sections,
    countries,
    countriesLoaded,
    hasStates,
    stateOptions,
    loadCountries,
    onBlur,
    onInput,
    validateAll,
    validateField,
    toBillingAddress,
    toShippingAddress,
    prefillFromCustomer,
  }
}
