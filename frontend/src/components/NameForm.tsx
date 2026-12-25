import { useState } from "react";
import { send } from "../api";
import { dark, field, white } from "../styles";
import Confirm from "./Confirm";
import Dialog from "./Dialog";
import Row from "./Row";

type Props = {
  path: "cities" | "genres";
  title: string;
  item?: { id: number; name: string };
  note: string;
  question?: string;
  reload: () => void;
  close: () => void;
};

export default function NameForm({ path, title, item, note, question, reload, close }: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      close();
      reload();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} close={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const body = { name: name.trim() };
          run(() => (item ? send("PUT", `${path}/${item.id}`, body) : send("POST", path, body)));
        }}
        noValidate
        className="flex flex-col gap-lg"
      >
        <Row id="item-name" label="Ном">
          <input
            id="item-name"
            autoComplete="off"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </Row>
        <p className="-mt-xs text-body-md text-text-secondary">{note}</p>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md *:grow">
          <button type="submit" disabled={busy} className={white}>
            Нигоҳ доштан
          </button>
          {item && question && (
            <button type="button" disabled={busy} onClick={() => setAsking(true)} className={dark}>
              Нест кардан
            </button>
          )}
        </div>
      </form>
      {asking && (
        <Confirm
          text={question!}
          note="Баргардонидан намешавад."
          yes="Нест кардан"
          run={() => run(() => send("DELETE", `${path}/${item!.id}`))}
          close={() => setAsking(false)}
        />
      )}
    </Dialog>
  );
}
