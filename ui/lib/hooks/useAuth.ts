import useSWRMutation from "swr/mutation";
import { configuration, withApiError } from "../api";
import {
  AuthApi,
  AuthLoginRequest,
  AuthRegisterRequest
} from "@niugh-internal/todo-api-client";

const authApi = new AuthApi(configuration);

export const useSignup = () =>
  useSWRMutation(
    { key: "auth/signup" },
    (
      _key,
      {
        arg: {
          authCredentials: { email, password }
        }
      }: {
        arg: AuthRegisterRequest;
      }
    ) =>
      withApiError(
        authApi.authRegister({ authCredentials: { email, password } })
      )
  );

export const useLogin = () =>
  useSWRMutation(
    { key: "auth/login" },
    (
      _key,
      {
        arg: {
          authCredentials: { email, password }
        }
      }: {
        arg: AuthLoginRequest;
      }
    ) =>
      withApiError(authApi.authLogin({ authCredentials: { email, password } }))
  );
