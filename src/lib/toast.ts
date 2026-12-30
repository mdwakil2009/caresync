import { toast } from "sonner";

/**
 * CareSync toast helpers.
 *
 * Keeps feedback copy, duration and duplicate prevention consistent across the
 * app. Toast IDs are derived from the supplied `id` so repeated clicks on the
 * same action update the existing toast instead of stacking duplicates.
 */

const DEFAULT_DURATION = 4000;

type ToastOptions = {
  id?: string;
  description?: string;
  duration?: number;
};

const resolveId = (message: string, id?: string) => id ?? `cs:${message}`;

export const notify = {
  success(message: string, options?: ToastOptions) {
    return toast.success(message, {
      id: resolveId(message, options?.id),
      description: options?.description,
      duration: options?.duration ?? DEFAULT_DURATION,
    });
  },

  error(message: string, options?: ToastOptions) {
    return toast.error(message, {
      id: resolveId(message, options?.id),
      description: options?.description,
      duration: options?.duration ?? 5000,
    });
  },

  info(message: string, options?: ToastOptions) {
    return toast.info(message, {
      id: resolveId(message, options?.id),
      description: options?.description,
      duration: options?.duration ?? DEFAULT_DURATION,
    });
  },

  warning(message: string, options?: ToastOptions) {
    return toast.warning(message, {
      id: resolveId(message, options?.id),
      description: options?.description,
      duration: options?.duration ?? DEFAULT_DURATION,
    });
  },

  loading(message: string, options?: ToastOptions) {
    return toast.loading(message, {
      id: resolveId(message, options?.id),
      description: options?.description,
    });
  },

  custom(
    content: Parameters<typeof toast.custom>[0],
    options?: {
      id?: string;
      duration?: number;
      description?: string;
    },
  ) {
    return toast.custom(content, {
      id: options?.id,
      duration: options?.duration,
      description: options?.description,
    });
  },

  dismiss(id?: string | number) {
    toast.dismiss(id);
  },

  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((value: T) => string);
      error: string | ((error: unknown) => string);
    },
    options?: { id?: string; description?: string },
  ) {
    const id = options?.id ?? "caresync-promise";

    notify.loading(messages.loading, {
      id,
      description: options?.description,
    });

    return promise.then(
      (value) => {
        notify.success(
          typeof messages.success === "function"
            ? messages.success(value)
            : messages.success,
          { id, description: options?.description },
        );
        return value;
      },
      (error: unknown) => {
        notify.error(
          typeof messages.error === "function"
            ? messages.error(error)
            : messages.error,
          { id, description: options?.description },
        );
        throw error;
      },
    );
  },
};
