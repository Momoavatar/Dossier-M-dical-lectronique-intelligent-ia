interface Props {
    value: number
    title: string
    type?: "rate" | "count"
  }
  
  const DashboardCard = ({ value, title, type }: Props) => {
    const formattedValue =
      type === "rate"
        ? `${value}%`
        : value.toLocaleString()
  
    return (
      <div className="w-full max-w-[230px] rounded-xl bg-white shadow-md p-4 flex flex-col items-center justify-center hover:shadow-lg transition-shadow duration-300">
        <p className="text-gray-500 text-sm font-medium tracking-wide uppercase">
          {title}
        </p>
        <h3 className="text-gray-900 text-4xl font-bold mt-3">{formattedValue}</h3>
      </div>
    )
  }
  
  export default DashboardCard
  