import { Formik } from "formik";

import Form from "../../../components/form/Form";
import FormikField from "../../../components/form/FormikField";
import FormikFocusError from "../../../components/form/FormikFocusError";
import FormActions from "../../../components/common/FormActions";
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
          <FormikFocusError />
          <FormikField
            name="nombre"
            label="Nombre"
            required
            placeholder="Ej. almacenes"
            hint="Nombre del módulo, en minúsculas."
          />
          <FormikField name="descripcion" label="Descripción" placeholder="Para qué sirve este permiso" />

          <FormActions cancelTo="/permisos" isLoading={isSubmitting} submitText={submitText} />
        </Form>
      )}
    </Formik>
  );
}
