import { useEffect } from "react";
import { Formik } from "formik";
import { Link } from "react-router-dom";

import PageState from "../../../components/common/PageState";
import Form from "../../../components/form/Form";
import Label from "../../../components/form/Label";
import Checkbox from "../../../components/form/input/Checkbox";
import { FormikInput } from "../../../components/form/input/FormikInput";
import Button from "../../../components/ui/button/Button";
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
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="usuario">
                Usuario <span className="text-error-500">*</span>
              </Label>
              <FormikInput id="usuario" name="usuario" autoComplete="off" placeholder="Nombre de usuario para iniciar sesión" />
            </div>
            <div>
              <Label htmlFor="email">
                Correo electrónico <span className="text-error-500">*</span>
              </Label>
              <FormikInput id="email" name="email" type="email" autoComplete="off" placeholder="correo@ejemplo.com" />
            </div>
            <div>
              <Label htmlFor="name">
                Nombre(s) <span className="text-error-500">*</span>
              </Label>
              <FormikInput id="name" name="name" placeholder="Nombre(s)" />
            </div>
            <div>
              <Label htmlFor="apellido_paterno">
                Apellido paterno <span className="text-error-500">*</span>
              </Label>
              <FormikInput id="apellido_paterno" name="apellido_paterno" placeholder="Apellido paterno" />
            </div>
            <div>
              <Label htmlFor="apellido_materno">Apellido materno</Label>
              <FormikInput id="apellido_materno" name="apellido_materno" placeholder="Apellido materno" />
            </div>
            <div>
              <Label htmlFor="password">
                Contraseña {!isEdit && <span className="text-error-500">*</span>}
              </Label>
              <FormikInput
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder={isEdit ? "Déjala en blanco para no cambiarla" : "Mínimo 6 caracteres"}
              />
            </div>
          </div>

          <Checkbox
            id="is_activo"
            label="Usuario activo"
            checked={values.is_activo}
            onChange={(checked) => setFieldValue("is_activo", checked)}
          />

          {isAdmin ? (
            <fieldset>
              <legend className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">Perfiles</legend>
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

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/usuarios"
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
