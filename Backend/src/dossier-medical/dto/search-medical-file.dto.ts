import { Sexe } from 'src/users/sexe.enum';

export class SearchMedicatDto {
  employeeFirstName?: string;
  employeeName?: string;
  home?: string;
  telNumber?: string;
  sexe?: Sexe;
  poste?: string;
  pregnancyStatus?: boolean;
}
