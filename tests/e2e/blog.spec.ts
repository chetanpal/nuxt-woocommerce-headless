import { test, expect } from 'playwright/test'

test.describe('Blog', () => {
  test('blog listing page loads with posts', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.locator('.blog-page__title')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('.blog-page__title')).toHaveText('The Edit')

    // Should show at least one blog card (the default "Hello world!" post)
    const cards = page.locator('.blog-card')
    await expect(cards.first()).toBeVisible({ timeout: 10000 })
  })

  test('blog card links to single post', async ({ page }) => {
    await page.goto('/blog')
    const firstCard = page.locator('.blog-card').first()
    await expect(firstCard).toBeVisible({ timeout: 10000 })

    // Get the href and navigate
    const href = await firstCard.getAttribute('href')
    expect(href).toContain('/blog/')

    await firstCard.click()

    // Single post page should load
    await expect(page.locator('.blog-post__title')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('.blog-post__content')).toBeVisible()
  })

  test('single blog post has proper structure', async ({ page }) => {
    await page.goto('/blog/hello-world')

    // Header elements
    await expect(page.locator('.blog-post__title')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('.blog-post__meta')).toBeVisible()

    // Content area
    await expect(page.locator('.blog-post__content')).toBeVisible()

    // Footer with share buttons
    await expect(page.locator('.blog-post__footer')).toBeVisible()
  })

  test('blog post 404 shows not found message', async ({ page }) => {
    await page.goto('/blog/this-post-does-not-exist-12345')

    await expect(page.locator('.blog-post__not-found')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=Post not found')).toBeVisible()
    await expect(page.locator('text=Back to blog')).toBeVisible()
  })
})
