import { expect, test } from "@playwright/test";

test.describe("Todo-TaskManager E2E Flow", () => {
  test("signup, login, dashboard, task CRUD, search/filter, and logout", async ({
    page,
  }) => {
    const uniqueId = Date.now();
    const email = `e2e.${uniqueId}@example.com`;
    const password = "Password123!";
    const taskName = `E2E Task ${uniqueId}`;
    const updatedTaskName = `E2E Updated ${uniqueId}`;

    // 1. Unauthenticated access to /dashboard redirects to /
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/");

    // 2. Sign up
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveURL("/signup");

    await page.locator("#name").fill("E2E User");
    await page.locator("#email").fill(email);
    await page.locator("#phone").fill("1234567890");
    await page.locator("#password").fill(password);
    await page.locator("#role").fill("User");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Account created! Please sign in.")).toBeVisible();

    // 3. Log in
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByText("Signed in successfully")).toBeVisible();

    // 4. Dashboard live stats start at 0 for a new user
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByText("Total Tasks")).toBeVisible();
    await expect(page.locator("p.tabular-nums").first()).toHaveText("0");

    // 5. Navigate to All Tasks and create a task
    await page.getByRole("link", { name: "All Tasks" }).click();
    await expect(page).toHaveURL("/alltasks");

    await page.getByRole("button", { name: "Create Tasks", exact: true }).click();
    await page.locator("#taskName").fill(taskName);
    await page.locator("#taskDescription").fill("Automated Playwright test task");
    await page.locator("#priority").selectOption("High");
    await page.locator("#category").selectOption("Professional");
    await page.getByRole("button", { name: "Create Task", exact: true }).click();

    await expect(page.getByText("Task created")).toBeVisible();
    await expect(page.getByText(taskName)).toBeVisible();

    // 6. Search & filter (300ms debounce)
    const searchInput = page.getByPlaceholder(
      "Search tasks by name or description..."
    );
    await searchInput.fill(taskName);
    await expect(page.getByText(taskName)).toBeVisible();

    await page.getByLabel("Filter by priority").selectOption("Low");
    await expect(page.getByText("No tasks found")).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.getByText(taskName)).toBeVisible();

    // 7. Inline status update -> Completed, verify Pending/Completed views
    const row = page.locator("tr", { hasText: taskName });
    await row.locator("select").selectOption("Completed");
    await expect(page.getByText("Status updated to Completed")).toBeVisible();

    await page.getByRole("link", { name: "Pending Tasks" }).click();
    await expect(page).toHaveURL("/pendingtasks");
    await expect(page.getByText(taskName)).toHaveCount(0);

    await page.getByRole("link", { name: "Completed Tasks" }).click();
    await expect(page).toHaveURL("/completedtasks");
    await expect(page.getByText(taskName)).toBeVisible();

    // 8. Edit task via modal
    await page.getByTitle("Edit task").first().click();
    await page.locator("#taskName").fill(updatedTaskName);
    await page.getByRole("button", { name: "Save Changes" }).click();

    await expect(page.getByText("Task updated")).toBeVisible();
    await expect(page.getByText(updatedTaskName)).toBeVisible();

    // 9. Delete task via ConfirmDeleteModal
    await page.getByTitle("Delete task").first().click();
    await expect(page.getByRole("heading", { name: "Delete Task" })).toBeVisible();
    await page.getByRole("button", { name: "Delete", exact: true }).click();

    await expect(page.getByText("Task deleted")).toBeVisible();
    await expect(page.getByText(updatedTaskName)).toHaveCount(0);

    // 10. Logout
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Logged out")).toBeVisible();
  });
});
