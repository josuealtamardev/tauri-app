import { useEffect, useState } from "react";
import { Formik } from "formik";

import Form from "../../../components/form/Form";
import FormikField from "../../../components/form/FormikField";
import FormikFocusError from "../../../components/form/FormikFocusError";
import FormSection from "../../../components/form/FormSection";
import FormActions from "../../../components/common/FormActions";
import { usePermisos } from "../../../hooks/usePermisos";
import type { PerfilFormValues, PerfilPermiso } from "../../../types/perfil";
import { perfilValidationSchema } from "../utils/perfilFormConfig";
import PermisosMatrix from "./PermisosMatrix";

interface PerfilFormProps {
  initialValues: PerfilFormValues;
  initialPermisos?: PerfilPermiso[];
  /** Solo un administrador puede asignar permisos a un perfil. */
  isAdmin: boolean;
  submitText: string;
  /** `permisos` va definido solo cuando el usuario es administrador. Devuelve `true` si se guardó. */
  onSubmit: (values: PerfilFormValues, permisos?: PerfilPermiso[]) => Promise<boolean>;
}

export default function PerfilForm({ initialValues, initialPermisos = [], isAdmin, submitText, onSubmit }: PerfilFormProps) {
  const { permisos: catalogo, loading, error, fetchPermisos } = usePermisos();
  const [permisos, setPermisos] = useState<PerfilPermiso[]>(initialPermisos);

  useEffect(() => {
    if (isAdmin) fetchPermisos();
  }, [isAdmin, fetchPermisos]);

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={perfilValidationSchema}
      enableReinitialize
      onSubmit={async (values, { setSubmitting }) => {
        await onSubmit(
          { nombre: values.nombre.trim(), descripcion: values.descripcion.trim() },
          isAdmin ? permisos : undefined
        );
        setSubmitting(false);
      }}
    >
      {({ handleSubmit, isSubmitting }) => (
        <Form onSubmit={() => handleSubmit()} className="space-y-6">
          <FormikFocusError />
          <FormSection title="Datos del perfil" columns={2}>
            <FormikField name="nombre" label="Nombre" required placeholder="Ej. gerente" />
            <FormikField name="descripcion" label="Descripción" placeholder="Para qué sirve este perfil" />
          </FormSection>

          {isAdmin ? (
            <section aria-labelledby="titulo-permisos">
              <h3 id="titulo-permisos" className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">
                Permisos del perfil
              </h3>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Marca lo que este perfil puede hacer en cada módulo. El permiso «administrador» da acceso total al sistema.
              </p>
              <PermisosMatrix
                catalogo={catalogo}
                value={permisos}
                onChange={setPermisos}
                loading={loading && catalogo.length === 0}
                error={error}
                onRetry={fetchPermisos}
              />
            </section>
          ) : (
            <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-500 dark:bg-white/[0.03] dark:text-gray-400">
              Solo un administrador puede cambiar los permisos de un perfil.
            </p>
          )}

          <FormActions cancelTo="/perfiles" isLoading={isSubmitting} submitText={submitText} />
        </Form>
      )}
    </Formik>
  );
}
