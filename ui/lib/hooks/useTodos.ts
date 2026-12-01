import {
  CreateTodoRequest,
  TodoDELETERequest,
  TodoGETRequest,
  TodoPATCHRequest,
  TodosApi
} from "@niugh-internal/todo-api-client";
import { configuration, withApiError } from "../api";
import useSWRMutation from "swr/mutation";
import useSWR from "swr";

const todoApi = new TodosApi(configuration);

export const useTodos = (filters: TodoGETRequest = {}) =>
  useSWR({ key: "todos/getTodos", request: filters }, ({ request }) =>
    withApiError(todoApi.todoGET(request))
  );

export const useCreateTodo = () =>
  useSWRMutation(
    { key: "todos/createTodo" },
    (
      _key,
      {
        arg: { ...createTodoRequest }
      }: {
        arg: CreateTodoRequest;
      }
    ) => {
      return withApiError(todoApi.todoPOST({ createTodoRequest }));
    }
  );

export const useUpdateTodo = () =>
  useSWRMutation(
    { key: "todos/updateTodo" },
    (
      _key,
      {
        arg: { id, updateTodoRequest }
      }: {
        arg: TodoPATCHRequest;
      }
    ) => {
      return withApiError(todoApi.todoPATCH({ id, updateTodoRequest }));
    }
  );

export const useDeleteTodo = () =>
  useSWRMutation(
    { key: "todos/deleteTodo" },
    (
      _key,
      {
        arg: { id }
      }: {
        arg: TodoDELETERequest;
      }
    ) => {
      return withApiError(todoApi.todoDELETE({ id }));
    }
  );
