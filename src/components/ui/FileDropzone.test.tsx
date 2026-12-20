import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileDropzone } from '@/components/ui/FileDropzone';

function createFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type });
}

describe('FileDropzone', () => {
  it('accepts valid image files and reports them via onChange', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileDropzone label="Item photos" files={[]} onChange={onChange} />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const validFile = createFile('wallet.jpg', 'image/jpeg', 1024);

    fireEvent.change(input, { target: { files: [validFile] } });

    expect(onChange).toHaveBeenCalledWith([validFile]);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('rejects unsupported file types with an error message', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileDropzone label="Item photos" files={[]} onChange={onChange} />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = createFile('notes.pdf', 'application/pdf', 1024);

    fireEvent.change(input, { target: { files: [badFile] } });

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/unsupported file type/i);
  });

  it('rejects files exceeding maxSizeBytes', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileDropzone
        label="Item photos"
        files={[]}
        maxSizeBytes={1024}
        onChange={onChange}
      />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const largeFile = createFile('huge.png', 'image/png', 2048);

    fireEvent.change(input, { target: { files: [largeFile] } });

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/size limit/i);
  });

  it('enforces maxFiles and allows removing an attached file', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const first = createFile('first.png', 'image/png', 512);
    const second = createFile('second.png', 'image/png', 512);

    const { container } = render(
      <FileDropzone
        label="Item photos"
        files={[first]}
        maxFiles={1}
        onChange={onChange}
      />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [second] } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/Maximum of 1 image/i);

    await user.click(screen.getByRole('button', { name: 'Remove first.png' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
