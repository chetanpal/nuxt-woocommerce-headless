import { test, expect } from 'playwright/test'

// Helper: add a simple product to cart from the shop page
async function addItemToCart(page: import('playwright/test').Page): Promise<boolean> {
  await page.goto('/shop')
  await expect(page.locator('.product-card').first()).toBeVisible({ timeout: 15000 })

  const cards = page.locator('.product-card')
  const count = await cards.count()

  for (let i = 0; i < count; i++) {
    const card = cards.nth(i)
    await card.hover()
    await page.waitForTimeout(300)
    const addBtn = card.locator('.product-card__add', { hasText: 'Add to bag' })
    if (await addBtn.isVisible().catch(() => false)) {
      await addBtn.click()
      // Wait for cart to update
      await expect(page.locator('.cart-drawer-overlay')).toBeVisible({ timeout: 10000 })
      return true
    }
  }
  return false
}

test.describe('Checkout page', () => {
  test('checkout page renders with form sections and order summary', async ({ page }) => {
    const added = await addItemToCart(page)
    if (!added) {
      test.skip(true, 'No simple products available for quick add')
      return
    }

    await page.goto('/checkout')

    // Verify all 3 sections
    await expect(page.locator('text=01 · Contact')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=02 · Shipping address')).toBeVisible()
    await expect(page.locator('text=03 · Payment method')).toBeVisible()

    // Verify order summary shows items
    await expect(page.locator('.order-summary__title')).toBeVisible()
    await expect(page.locator('.order-summary__item').first()).toBeVisible()

    // Verify Place Order button exists (use the sidebar one which is visible on desktop)
    await expect(page.locator('.order-summary__cta')).toBeVisible()
  })

  test('checkout validates required fields on submit', async ({ page }) => {
    const added = await addItemToCart(page)
    if (!added) {
      test.skip(true, 'No simple products available for quick add')
      return
    }

    await page.goto('/checkout')
    await expect(page.locator('text=01 · Contact')).toBeVisible({ timeout: 10000 })

    // Ensure Vue hydration is complete by interacting with a form field
    await page.locator('#co-email').click()
    await page.waitForTimeout(200)

    // Click the desktop Place Order button (in sidebar)
    await page.locator('.order-summary__cta').click()

    // Validation errors should appear
    await expect(page.locator('.checkout-field__error').first()).toBeVisible({ timeout: 10000 })

    // Count errors — should have multiple
    const errorCount = await page.locator('.checkout-field__error').count()
    expect(errorCount).toBeGreaterThanOrEqual(5)
  })

  test('checkout form fields have proper autocomplete attributes', async ({ page }) => {
    await page.goto('/checkout')

    // Verify form elements exist with correct autocomplete
    await expect(page.locator('input[autocomplete="email"]')).toBeAttached({ timeout: 10000 })
    await expect(page.locator('input[autocomplete="tel"]')).toBeAttached()
    await expect(page.locator('input[autocomplete="given-name"]')).toBeAttached()
    await expect(page.locator('input[autocomplete="family-name"]')).toBeAttached()
    await expect(page.locator('input[autocomplete="street-address"]')).toBeAttached()
    await expect(page.locator('input[autocomplete="address-level2"]')).toBeAttached()
    await expect(page.locator('input[autocomplete="postal-code"]')).toBeAttached()
    await expect(page.locator('[autocomplete="country"]')).toBeAttached()

    // Verify country is a select dropdown
    await expect(page.locator('select[autocomplete="country"]')).toBeAttached()
  })

  test('checkout form shows field errors on blur', async ({ page }) => {
    const added = await addItemToCart(page)
    if (!added) {
      test.skip(true, 'No simple products available for quick add')
      return
    }

    await page.goto('/checkout')
    await expect(page.locator('text=01 · Contact')).toBeVisible({ timeout: 10000 })

    // Ensure hydration completes, then trigger blur validation
    const emailInput = page.locator('#co-email')
    const phoneInput = page.locator('#co-phone')
    await emailInput.click()
    await page.waitForTimeout(300)
    await phoneInput.click()
    await page.waitForTimeout(200)

    // Error should appear for email
    await expect(page.locator('.checkout-field__error').filter({ hasText: 'Email is required' })).toBeVisible({ timeout: 10000 })

    // Type invalid email and blur
    await emailInput.click()
    await emailInput.type('notanemail')
    await phoneInput.click()
    await expect(page.locator('.checkout-field__error').filter({ hasText: 'Enter a valid email' })).toBeVisible({ timeout: 5000 })

    // Clear and type valid email — error should clear
    await emailInput.click()
    await emailInput.fill('test@example.com')
    await phoneInput.click()
    await expect(page.locator('.checkout-field__error').filter({ hasText: 'Enter a valid email' })).not.toBeVisible()
  })
})
