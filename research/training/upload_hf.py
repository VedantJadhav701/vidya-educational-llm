"""Upload a folder to a PRIVATE Hugging Face repo (model or dataset).

    HF_WRITE_TOKEN=$(cat /scratch/hf/write_token) python research/training/upload_hf.py \
        --folder /scratch/ckpt/vidya-v2/final --repo vedantjadhav701/vidya-v2-4b --type model
"""

import argparse
import os

from huggingface_hub import HfApi


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--folder", required=True)
    p.add_argument("--repo", required=True)
    p.add_argument("--type", choices=["model", "dataset"], default="model")
    p.add_argument("--message", default="Upload from MI300X training run")
    p.add_argument("--path-in-repo", default=None, help="upload into this sub-folder of the repo")
    a = p.parse_args()

    api = HfApi(token=os.environ["HF_WRITE_TOKEN"])
    api.create_repo(a.repo, repo_type=a.type, private=True, exist_ok=True)
    info = api.repo_info(a.repo, repo_type=a.type)
    if not info.private:
        raise SystemExit(f"Refusing to upload: {a.repo} exists and is PUBLIC")
    api.upload_folder(
        folder_path=a.folder, repo_id=a.repo, repo_type=a.type, commit_message=a.message, path_in_repo=a.path_in_repo
    )
    print(f"uploaded {a.folder} -> https://huggingface.co/{'datasets/' if a.type == 'dataset' else ''}{a.repo} (private)")


if __name__ == "__main__":
    main()
