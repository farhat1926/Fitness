import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Footprints,
  Gauge,
  Hamburger,
  HeartPulse,
  Scale,
  Ruler,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { getMotivationalMessage } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import type { ActivityEntry, FoodEntry } from "../types";
import { useMemo } from "react";
import CaloriesChart from "../components/CaloriesChart";

const StatCard = ({
  label,
  value,
  unit,
  icon: Icon,
  iconClass,
  iconBg,
  hint,
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon: typeof Activity;
  iconClass: string;
  iconBg: string;
  hint: string;
}) => (
  <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</span>
          {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
        </div>
      </div>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}>
        <Icon className={`h-5 w-5 ${iconClass}`} />
      </div>
    </div>
    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
  </div>
);

const ProgressTrack = ({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) => {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

const Dashboard = () => {
      const { user, allActivityLogs, allFoodLogs } = useAppContext();

    const today = new Date().toLocaleDateString("en-CA");

    const todayFood = useMemo(
      () =>
        (Array.isArray(allFoodLogs) ? allFoodLogs : []).filter(
          (food: FoodEntry) => food.createdAt?.split("T")[0] === today
        ),
      [allFoodLogs, today]
    );

    const todayActivities = useMemo(
      () =>
        (Array.isArray(allActivityLogs) ? allActivityLogs : []).filter(
          (activity: ActivityEntry) =>
            activity.createdAt?.split("T")[0] === today
        ),
      [allActivityLogs, today]
    );

  const calorieLimit = Number(user?.dailyCalorieIntake) || 2000;
  const burnGoal = Number(user?.dailyCalorieBurn) || 400;
  const totalCalories = todayFood.reduce((sum, item) => sum + Number(item.calories || 0), 0);
  const remainingCalories = calorieLimit - totalCalories;
  const totalActivityMinutes = todayActivities.reduce((sum, item) => sum + Number(item.duration || 0), 0);
  const totalBurned = todayActivities.reduce((sum, item) => sum + Number(item.calories || 0), 0);
  const caloriePercent = calorieLimit > 0 ? Math.round((totalCalories / calorieLimit) * 100) : 0;
  const motivation = getMotivationalMessage(totalCalories, totalActivityMinutes, calorieLimit);


  const bmi = user?.weight && user?.height
    ? Number((user.weight / Math.pow(user.height / 100, 2)).toFixed(1))
    : null;
  const bmiStatus = bmi === null
    ? null
    : bmi < 18.5
      ? { label: "Underweight", color: "text-sky-600", position: "12%" }
      : bmi < 25
        ? { label: "Healthy range", color: "text-emerald-600", position: "38%" }
        : bmi < 30
          ? { label: "Overweight", color: "text-amber-600", position: "66%" }
          : { label: "Obesity range", color: "text-rose-600", position: "88%" };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Welcome banner */}
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 text-white shadow-xl shadow-emerald-900/10 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5 blur-2xl" />
          <div className="relative z-10 grid gap-7 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-50 backdrop-blur">
                <HeartPulse className="h-4 w-4" />
                YOUR DAILY WELLNESS
              </div>
              <p className="text-sm font-medium text-emerald-50/90">Welcome back,</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                {user?.username || "Fitness friend"} <span aria-hidden="true">👋</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/90 sm:text-base">
                Small steps every day lead to big changes. Keep moving toward your best self.
              </p>
            </div>
            <div className="flex max-w-md items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl">
                {motivation.emoji}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">A little motivation</p>
                <p className="mt-1 text-sm font-medium leading-6 text-white">{motivation.text}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Daily overview */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">Your overview</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Today at a glance</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Calories consumed"
              value={totalCalories.toLocaleString()}
              unit="kcal"
              icon={Hamburger}
              iconBg="bg-orange-50 dark:bg-orange-500/10"
              iconClass="text-orange-500"
              hint={`${todayFood.length} meal${todayFood.length === 1 ? "" : "s"} logged today`}
            />
            <StatCard
              label="Calories burned"
              value={totalBurned.toLocaleString()}
              unit="kcal"
              icon={Flame}
              iconBg="bg-rose-50 dark:bg-rose-500/10"
              iconClass="text-rose-500"
              hint={`Daily goal: ${burnGoal.toLocaleString()} kcal`}
            />
            <StatCard
              label="Active time"
              value={totalActivityMinutes}
              unit="min"
              icon={Footprints}
              iconBg="bg-sky-50 dark:bg-sky-500/10"
              iconClass="text-sky-600"
              hint="Time spent moving today"
            />
            <StatCard
              label="Workouts"
              value={todayActivities.length}
              icon={Zap}
              iconBg="bg-violet-50 dark:bg-violet-500/10"
              iconClass="text-violet-600"
              hint="Activities completed today"
            />
          </div>
        </section>

        {/* Calorie progress */}
        <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 dark:bg-orange-500/10">
                  <Gauge className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-bold">Calorie balance</h3>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Your daily intake target</p>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${remainingCalories >= 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"}`}>
                {remainingCalories >= 0 ? "On track" : "Over target"}
              </span>
            </div>

            <div className="mt-7 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Consumed so far</p>
                <p className="mt-1 text-4xl font-bold tracking-tight">{totalCalories.toLocaleString()} <span className="text-base font-medium text-slate-400">kcal</span></p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500 dark:text-slate-400">Daily target</p>
                <p className="mt-1 text-xl font-bold">{calorieLimit.toLocaleString()} <span className="text-sm font-medium text-slate-400">kcal</span></p>
              </div>
            </div>
            <div className="mt-5">
              <ProgressTrack value={totalCalories} max={calorieLimit} color={remainingCalories >= 0 ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-rose-500 to-red-600"} />
              <div className="mt-2 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>0 kcal</span>
                <span>{caloriePercent}% of daily target</span>
              </div>
            </div>

            <div className={`mt-6 flex items-center gap-3 rounded-2xl p-4 ${remainingCalories >= 0 ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-rose-50 dark:bg-rose-500/10"}`}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-900 ${remainingCalories >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                {remainingCalories >= 0 ? <ArrowDownRight className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
              </div>
              <div>
                <p className={`font-bold ${remainingCalories >= 0 ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300"}`}>
                  {Math.abs(remainingCalories).toLocaleString()} kcal {remainingCalories >= 0 ? "remaining" : "over target"}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {remainingCalories >= 0 ? "You still have room within today's intake goal." : "Consider balancing your intake with your overall plan."}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 p-5 text-white shadow-sm sm:p-7 dark:border dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15">
                <Target className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Your current goal</p>
                <h3 className="mt-0.5 text-lg font-bold">Stay consistent</h3>
              </div>
            </div>
            <div className="my-6 h-px bg-white/10" />
            <p className="text-sm text-slate-400">Fitness focus</p>
            <p className="mt-2 text-2xl font-bold">
              {user?.goal === "lose" ? "Lose weight 🔥" : user?.goal === "gain" ? "Build muscle 💪" : "Maintain weight ⚖️"}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Keep your routine realistic and sustainable. Progress comes from habits you can repeat.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <TrendingUp className="h-4 w-4" />
              One day at a time
            </div>
          </div>
        </section>

        {/* Body metrics and summary */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10">
                <Scale className="h-6 w-6 text-indigo-500" />
              </div>
              <div>
                <h3 className="font-bold">Body metrics</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Your personal measurements</p>
              </div>
            </div>
            {user && (user.weight || user.height) ? (
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Scale className="h-4 w-4" /> Weight</div>
                  <p className="mt-3 text-2xl font-bold">{user.weight || "—"} <span className="text-sm font-medium text-slate-400">kg</span></p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Ruler className="h-4 w-4" /> Height</div>
                  <p className="mt-3 text-2xl font-bold">{user.height || "—"} <span className="text-sm font-medium text-slate-400">cm</span></p>
                </div>
                {bmi !== null && bmiStatus && (
                  <div className="col-span-2 mt-1 rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Body Mass Index (BMI)</p>
                        <p className={`mt-1 text-3xl font-bold ${bmiStatus.color}`}>{bmi}</p>
                      </div>
                      <span className={`text-sm font-semibold ${bmiStatus.color}`}>{bmiStatus.label}</span>
                    </div>
                    <div className="relative mt-4">
                      <div className="flex h-2 overflow-hidden rounded-full">
                        <div className="w-1/4 bg-sky-400" />
                        <div className="w-1/4 bg-emerald-400" />
                        <div className="w-1/4 bg-amber-400" />
                        <div className="w-1/4 bg-rose-400" />
                      </div>
                      <div className="absolute -top-1.5 h-5 w-1.5 rounded-full border-2 border-white bg-slate-900 shadow dark:border-slate-900 dark:bg-white" style={{ left: bmiStatus.position }} />
                    </div>
                    <div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>Underweight</span><span>Healthy</span><span>Overweight</span><span>Obesity</span></div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
                <Scale className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 font-semibold">Add your body metrics</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter your weight and height in your profile to see your BMI here.</p>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 dark:bg-teal-500/10">
                <Activity className="h-6 w-6 text-teal-600" />
              </div>
              <div>
                <h3 className="font-bold">Today's summary</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">A quick look at your effort</p>
              </div>
            </div>
            <div className="mt-6 space-y-1">
              {[
                { label: "Meals logged", value: todayFood.length.toString(), icon: Hamburger },
                { label: "Calories consumed", value: `${totalCalories.toLocaleString()} kcal`, icon: Flame },
                { label: "Active time", value: `${totalActivityMinutes} min`, icon: Footprints },
                { label: "Workouts completed", value: todayActivities.length.toString(), icon: Zap },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/70">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Weekly chart */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">Keep it up</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight">This week's progress</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Track your calorie trends over time.</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
              Weekly insights
            </div>
          </div>
          <CaloriesChart />
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
