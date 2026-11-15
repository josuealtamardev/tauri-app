import { Formik } from "formik";
import { Link } from "react-router-dom";

import Form from "../../../components/form/Form";
import Label from "../../../components/form/Label";
import { FormikInput } from "../../../components/form/input/FormikInput";
import Button from "../../../components/ui/button/Button";
import type { PermisoFormValues } from "../../../types/permiso";
import { permisoValidationSchema } from "../utils/permisoFormConfig";

interface PermisoFormProps {
  initialValues: PermisoFormValues;
  submitText: string;
  /** Devuelve `true` si se guardó (la página se encarga de navegar). */
  onSubmit: (values: PermisoFormValues) => Promise<boolean>;
}

export default function PermisoForm({ initialValues, submitText, onSubmit }: PermisoFormProps) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={permisoValidationSchema}
      enableReinitialize
      onSubmit={async (values, { setSubmitting }) => {
        await onSubmit({ nombre: values.nombre.trim(), descripcion: values.descripcion.trim() });
        setSubmitting(false);
      }}
    >
      {({ handleSubmit, isSubmitting }) => (
        <Form onSubmit={() => handleSubmit()} className="space-y-5">
          <div>
            <Label htmlFor="nombre">
              Nombre <span className="text-error-500">*</span>
            </Label>
            <FormikInput id="nombre" name="nombre" placeholder="Ej. almacenes" hint="Nombre del módulo, en minúsculas." />
          </div>

          <div>
            <Label htmlFor="descripcion">Descripción</Label>
            <FormikInput id="descripcion" name="descripcion" placeholder="Para qué sirve este permiso" />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/permisos"
              className="px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Cancelar
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : submitText}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
