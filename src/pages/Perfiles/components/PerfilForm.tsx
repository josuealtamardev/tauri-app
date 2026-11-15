import { useEffect, useState } from "react";
import { Formik } from "formik";
import { Link } from "react-router-dom";

import Form from "../../../components/form/Form";
import Label from "../../../components/form/Label";
import { FormikInput } from "../../../components/form/input/FormikInput";
import Button from "../../../components/ui/button/Button";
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
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="nombre">
                Nombre <span className="text-error-500">*</span>
              </Label>
              <FormikInput id="nombre" name="nombre" placeholder="Ej. gerente" />
            </div>
            <div>
              <Label htmlFor="descripcion">Descripción</Label>
              <FormikInput id="descripcion" name="descripcion" placeholder="Para qué sirve este perfil" />
            </div>
          </div>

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

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/perfiles"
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
