
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import { useAppContext } from "../context/AppContext";
import type { FoodEntry, ActivityEntry } from "../types";

const CaloriesChart = () => {
  const { allActivityLogs, allFoodLogs } = useAppContext();

  // Pastikan data selalu berupa array
  const foodLogs: FoodEntry[] = Array.isArray(allFoodLogs)
    ? allFoodLogs
    : [];

  const activityLogs: ActivityEntry[] = Array.isArray(allActivityLogs)
    ? allActivityLogs
    : [];

  const getData = () => {
    const data = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      // Gunakan tanggal lokal agar tidak bergeser karena zona waktu
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const dateString = `${year}-${month}-${day}`;

      const dayName = date.toLocaleDateString("en-US", {
        weekday: "short",
      });

      const dailyFood = foodLogs.filter(
        (log) => log.createdAt?.split("T")[0] === dateString
      );

      const dailyActivity = activityLogs.filter(
        (log) => log.createdAt?.split("T")[0] === dateString
      );

      const intake = dailyFood.reduce(
        (sum, item) => sum + Number(item.calories || 0),
        0
      );

      const burn = dailyActivity.reduce(
        (sum, item) => sum + Number(item.calories || 0),
        0
      );

      data.push({
        name: dayName,
        Intake: intake,
        Burn: burn,
        date: dateString,
      });
    }

    return data;
  };

  const data = getData();

  return (
    <div className="mt-4 h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
          />

          <Tooltip
            cursor={{ fill: "transparent" }}
            contentStyle={{
              backgroundColor: "#fff",
              borderRadius: "12px",
              border: "none",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
          />

          <Legend
            iconType="circle"
            wrapperStyle={{ paddingTop: "10px" }}
          />

          <Bar
            dataKey="Intake"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
            barSize={12}
            name="Intake"
          />

          <Bar
            dataKey="Burn"
            fill="#f97316"
            radius={[4, 4, 0, 0]}
            barSize={12}
            name="Burn"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CaloriesChart;
