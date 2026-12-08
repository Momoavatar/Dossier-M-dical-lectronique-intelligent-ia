import { Avatar } from "@mui/material";

export interface Employee {
  patientNumberId: number;
  employeefirstname: string;
  employeename: string;
  email: string;
  home: string;
  telNumber: string;
  sexe: string;
  poste: string;
  department: string;
  pregnancyStatus: Boolean;
  createdAt: Date;
  MedicalFile: any;
}

interface EmployeeCardProps {
  employee: Employee;
  onSelect: (employee: Employee) => void;
  isSelected?: boolean;
}

export default function EmployeeCardManagement({
  employee,
  onSelect,
  isSelected = false,
}: EmployeeCardProps) {

  return (
    <div
      className={`p-6 transition-all cursor-pointer ${
        isSelected ? "bg-blue-50 border-blue-400" : "border-gray-200"
      }`}
      onClick={() => onSelect(employee)}
    >
      <div className="flex items-center gap-4">
        <Avatar>
          {`${employee.employeefirstname.charAt(
            0
          )}${employee.employeename.charAt(0)}`}
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{`${employee.employeefirstname} ${employee.employeename}`}</h3>
          </div>
          <p className="text-sm text-gray-600">
            {employee.poste} • {employee.department}
          </p>
        </div>
      </div>
    </div>
  );
}
