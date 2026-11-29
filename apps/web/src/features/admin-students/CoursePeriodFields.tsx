import { MenuItem, TextField } from '@mui/material';
import { type AdminCatalogOptionsResponse } from '@gestao/shared';

interface CoursePeriodFieldsProps {
  catalog: AdminCatalogOptionsResponse | undefined;
  disabled: boolean;
}

export function CoursePeriodFields({ catalog, disabled }: CoursePeriodFieldsProps) {
  return (
    <>
      <TextField
        select
        required
        name="courseId"
        label="Curso"
        defaultValue=""
        disabled={disabled || !catalog?.courses.length}
        helperText="Selecione um curso ativo."
      >
        <MenuItem value="" disabled>
          Selecione um curso
        </MenuItem>
        {catalog?.courses.map((course) => (
          <MenuItem key={course.id} value={course.id}>
            {course.code} — {course.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        required
        name="periodId"
        label="Período"
        defaultValue=""
        disabled={disabled || !catalog?.periods.length}
        helperText="Selecione um período ativo."
      >
        <MenuItem value="" disabled>
          Selecione um período
        </MenuItem>
        {catalog?.periods.map((period) => (
          <MenuItem key={period.id} value={period.id}>
            {period.code} — {period.name}
          </MenuItem>
        ))}
      </TextField>
    </>
  );
}
