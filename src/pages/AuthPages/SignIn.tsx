import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Iniciar Sesión | Laboratorio Piedad"
        description="Panel de acceso de Laboratorio Piedad"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}