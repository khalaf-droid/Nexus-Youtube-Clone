import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should allow a user to login, verify storage, and logout', async ({ page }) => {
    // Navigate to the login page
    await page.goto('/login');

    // Fill in credentials
    await page.fill('input[name="email"]', 'testuser@nexus.com');
    await page.fill('input[name="password"]', 'securepassword');

    // Setup network interception to mock the API response
    await page.route('**/api/v1/users/login', async (route) => {
      const json = {
        success: true,
        statusCode: 200,
        data: {
          user: { _id: '123', username: 'testuser', email: 'testuser@nexus.com' },
          accessToken: 'mocked-jwt-token',
          refreshToken: 'mocked-refresh-token'
        },
        message: 'Logged in successfully'
      };
      await route.fulfill({ json });
    });

    // Click the login button
    await page.click('button[type="submit"]');

    // Verify navigation to home page
    await expect(page).toHaveURL('/home');

    // Verify local storage is populated
    const token = await page.evaluate(() => localStorage.getItem('nexus_access_token'));
    expect(token).toBe('mocked-jwt-token');

    // Open profile menu and click logout
    await page.click('button[aria-label="Profile menu"]');
    
    await page.route('**/api/v1/users/logout', async (route) => {
      await route.fulfill({ json: { success: true, statusCode: 200, message: 'Logged out' } });
    });

    await page.click('button:has-text("Logout")');

    // Verify redirected back to login
    await expect(page).toHaveURL('/login');
    
    // Verify local storage is cleared
    const clearedToken = await page.evaluate(() => localStorage.getItem('nexus_access_token'));
    expect(clearedToken).toBeNull();
  });
});

test.describe('Video Interactions', () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate by injecting token directly
    await page.addInitScript(() => {
      localStorage.setItem('nexus_access_token', 'test-token');
      localStorage.setItem('nexus_refresh_token', 'test-refresh');
    });
  });

  test('should search for a video and navigate to the watch page', async ({ page }) => {
    await page.goto('/home');

    // Find the search input in the header
    await page.fill('app-header input[type="text"]', 'Playwright Tutorial');
    await page.press('app-header input[type="text"]', 'Enter');

    // Verify URL changed to search route
    await expect(page).toHaveURL(/.*\/search\?q=Playwright\+Tutorial/);

    // Mock search results
    await page.route('**/api/v1/videos/search*', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          statusCode: 200,
          data: {
            videos: [
              { _id: 'vid1', title: 'Playwright Tutorial 101', views: 1000 }
            ]
          }
        }
      });
    });

    // Wait for the video card to render and click it
    const videoCard = page.locator('app-video-card').first();
    await expect(videoCard).toBeVisible();
    await videoCard.click();

    // Verify navigation to watch page
    await expect(page).toHaveURL(/.*\/watch\/vid1/);
  });
});
