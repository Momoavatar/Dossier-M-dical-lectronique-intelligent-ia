import { Avatar, Button } from "@mui/material";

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

export default function EmployeeCard({
  employee,
  onSelect,
  isSelected = false,
}: EmployeeCardProps) {
  const lastVisit = employee.MedicalFile?.[0]?.lastVisitDateAt
    ? new Date(employee.MedicalFile[0].lastVisitDateAt).toLocaleDateString()
    : "N/A";

  return (
    <div
      className={`p-6 rounded-xl shadow-sm border hover:shadow-md hover:bg-gray-50 transition-all cursor-pointer ${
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
          <p className="text-sm text-gray-500">Dernier bilan : {lastVisit}</p>
        </div>
        <div className="text-right space-y-2">
          <div>
            <Button
              variant="outlined"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(employee);
              }}
              aria-label={`Voir dossier de ${employee.employeefirstname} ${employee.employeename}`}
            >
              Voir Dossier
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
