<?php

use App\Models\Mosque;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function dashboardMosque(User $user, int $openingBalance = 0): Mosque
{
    $mosque = Mosque::create([
        'name' => 'Masjid Pengujian', 'province' => 'Jawa Barat',
        'city' => 'Bandung', 'district' => 'Coblong',
        'opening_balance' => $openingBalance,
    ]);
    $user->mosques()->attach($mosque);

    return $mosque;
}

function dashboardTransaction(Mosque $mosque, string $type, string $date, int $amount): void
{
    $mosque->transactions()->create([
        'type' => $type, 'transaction_date' => $date,
        'amount' => $amount, 'category' => 'Umum', 'description' => 'Transaksi pengujian',
    ]);
}

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('users without a mosque are redirected to setup', function () {
    $this->actingAs(User::factory()->create())->get(route('dashboard'))
        ->assertRedirect(route('mosque.setup'));
});

test('dashboard returns numeric zero months and the stored opening balance without transactions', function () {
    $this->travelTo(now()->setDate(2026, 1, 31));
    $user = User::factory()->create();
    dashboardMosque($user, 2000000);

    $this->actingAs($user)->get(route('dashboard'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('dashboard')
            ->where('summary', [
                'openingBalance' => 2000000, 'totalIncome' => 0,
                'totalExpense' => 0, 'balance' => 2000000,
            ])
            ->where('monthlyTransactions', collect(['2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01'])
                ->map(fn ($month) => ['month' => $month, 'income' => 0, 'expense' => 0])->all()));
});

test('dashboard separates transaction types by transaction date and isolates mosque balances', function () {
    $this->travelTo(now()->setDate(2026, 1, 31));
    $user = User::factory()->create();
    $mosque = dashboardMosque($user, 3000000);
    $other = dashboardMosque(User::factory()->create(), 900000000);
    dashboardTransaction($other, 'income', '2026-01-01', 999000000);
    dashboardTransaction($other, 'expense', '2025-12-31', 999000000);
    dashboardTransaction($mosque, 'income', '2025-07-31', 1000000);
    dashboardTransaction($mosque, 'income', '2025-08-01', 2000000);
    dashboardTransaction($mosque, 'income', '2025-08-31', 500000);
    dashboardTransaction($mosque, 'income', '2025-12-31', 7000000);
    dashboardTransaction($mosque, 'expense', '2025-12-31', 5000000);
    dashboardTransaction($mosque, 'expense', '2026-01-01', 250000);
    dashboardTransaction($mosque, 'income', '2026-01-31', 0);
    // All-time totals retain future records; the six-month chart excludes them.
    dashboardTransaction($mosque, 'income', '2026-02-01', 750000);

    $this->actingAs($user)->get(route('dashboard'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('dashboard')
            ->where('mosque.id', $mosque->id)
            ->where('summary', [
                'openingBalance' => 3000000, 'totalIncome' => 11250000,
                'totalExpense' => 5250000, 'balance' => 9000000,
            ])
            ->where('monthlyTransactions', [
                ['month' => '2025-08', 'income' => 2500000, 'expense' => 0],
                ['month' => '2025-09', 'income' => 0, 'expense' => 0],
                ['month' => '2025-10', 'income' => 0, 'expense' => 0],
                ['month' => '2025-11', 'income' => 0, 'expense' => 0],
                ['month' => '2025-12', 'income' => 7000000, 'expense' => 5000000],
                ['month' => '2026-01', 'income' => 0, 'expense' => 250000],
            ]));
});
