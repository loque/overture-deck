type StepApi = {
  readonly kind: "StepApi";
};

export function useStep(_count?: number): StepApi {
  void _count;

  throw new Error("useStep is not implemented yet");
}
