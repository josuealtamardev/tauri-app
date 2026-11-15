import { useEffect } from "react";
import { Formik } from "formik";

import PageState from "../../../components/common/PageState";
import Form from "../../../components/form/Form";
import FormikField from "../../../components/form/FormikField";
import FormikFocusError from "../../../components/form/FormikFocusError";
import FormSection from "../../../components/form/FormSection";
import FormActions from "../../../components/common/FormActions";
import Checkbox from "../../../components/form/input/Checkbox";
import { usePerfiles } from "../../../hooks/usePerfiles";
import type { UsuarioFormValues } from "../../../types/usuario";
import { getUsuarioValidationSchema } from "../utils/usuarioFormConfig";

interface UsuarioFormProps {
  initialValues: UsuarioFormValues;
  isEdit: boolean;
  /** Solo un administrador puede asignar perfiles. */
  isAdmin: boolean;
  submitText: string;
  /** Devuelve `true` si se guardó (la página se encarga de navegar). */
  onSubmit: (values: UsuarioFormValues) => Promise<boolean>;
}

export default function UsuarioForm({ initialValues, isEdit, isAdmin, submitText, onSubmit }: UsuarioFormProps) {
  const { perfiles, loading, error, fetchPerfiles } = usePerfiles();

  useEffect(() => {
    if (isAdmin) fetchPerfiles();
  }, [isAdmin, fetchPerfiles]);

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={getUsuarioValidationSchema(isEdit)}
      enableReinitialize
      onSubmit={async (values, { setSubmitting }) => {
        await onSubmit(values);
        setSubmitting(false);
      }}
    >
      {({ handleSubmit, isSubmitting, values, setFieldValue }) => (
        <Form onSubmit={() => handleSubmit()} className="space-y-6">
          <FormikFocusError />
          <FormSection title="Datos de acceso" columns={2}>
            <FormikField name="usuario" label="Usuario" required autoComplete="off" placeholder="Nombre de usuario para iniciar sesión" />
            <FormikField name="email" label="Correo electrónico" required type="email" autoComplete="off" placeholder="correo@ejemplo.com" />
            <FormikField
              name="password"
              label="Contraseña"
              required={!isEdit}
              password
              autoComplete="new-password"
              placeholder={isEdit ? "Déjala en blanco para no cambiarla" : "Mínimo 6 caracteres"}
            />
          </FormSection>

          <FormSection title="Datos personales" columns={2}>
            <FormikField name="name" label="Nombre(s)" required placeholder="Nombre(s)" />
            <FormikField name="apellido_paterno" label="Apellido paterno" required placeholder="Apellido paterno" />
            <FormikField name="apellido_materno" label="Apellido materno" placeholder="Apellido materno" />
          </FormSection>

          <Checkbox
            id="is_activo"
            label="Usuario activo"
            checked={values.is_activo}
            onChange={(checked) => setFieldValue("is_activo", checked)}
          />

          {isAdmin ? (
            <fieldset>
              <legend className="mb-1 text-base font-semibold text-foreground">Perfiles</legend>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Los permisos del usuario son la suma de los permisos de sus perfiles.
              </p>
              <PageState loading={loading && perfiles.length === 0} error={error} onRetry={fetchPerfiles} loadingText="Cargando perfiles...">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {perfiles.map((perfil) => (
                    <Checkbox
                      key={perfil.id}
                      label={perfil.nombre}
                      checked={values.perfil_ids.includes(perfil.id)}
                      onChange={(checked) =>
                        setFieldValue(
                          "perfil_ids",
                          checked
                            ? [...values.perfil_ids, perfil.id]
                            : values.perfil_ids.filter((id) => id !== perfil.id)
                        )
                      }
                    />
                  ))}
                  {perfiles.length === 0 && <p className="text-sm text-gray-500">No hay perfiles registrados.</p>}
                </div>
              </PageState>
            </fieldset>
          ) : (
            <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-500 dark:bg-white/[0.03] dark:text-gray-400">
              Solo un administrador puede asignar o cambiar los perfiles de un usuario.
            </p>
          )}

          <FormActions cancelTo="/usuarios" isLoading={isSubmitting} submitText={submitText} />
        </Form>
      )}
    </Formik>
  );
}
