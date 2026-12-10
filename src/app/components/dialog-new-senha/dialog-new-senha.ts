import { Component, Inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DetailsService } from '../../service/details.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dialog-new-senha',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './dialog-new-senha.html',
  styleUrl: './dialog-new-senha.css',
})
export class DialogNewSenhaComponent implements OnInit {
  updateSenhaForm!: FormGroup;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { id: number },
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<DialogNewSenhaComponent>,
    private detailsService: DetailsService,
    private toast: ToastrService,
  ) {}

  ngOnInit(): void {
    console.log('ID do usuário recebido no diálogo:', this.data.id);
    // Cria o fromulario para alterar a senha
    this.updateSenhaForm = this.fb.group({
      id: this.fb.control(this.data.id),
      senhaAtual: this.fb.control('', [Validators.required]),
      novaSenha: this.fb.control('', [Validators.required]),
      confirmarNovaSenha: this.fb.control('', [Validators.required]),
    });
  }

  salvarNovaSenha(): void {
    const novaSenha = this.updateSenhaForm.get('novaSenha')?.value;
    const confirmarNovaSenha = this.updateSenhaForm.get('confirmarNovaSenha')?.value;

    if (novaSenha !== confirmarNovaSenha) {
      this.toast.error('As senhas devem ser iguais!');
      return;
    }

    if (this.updateSenhaForm.invalid) {
      this.toast.error('Preencha todos os campos corretamente!');
      return;
    }

    // Prosseguir com a alteração da senha
    this.detailsService.updatePassword(this.updateSenhaForm.value).subscribe({
      next: (resp) => {
        this.toast.success('Senha atualizada com sucesso!');
        this.dialogRef.close();
      },
      error: (error) => {
        this.toast.error('Erro ao atualizar a senha.');
      },
    });
  }

  validaCampos(): boolean {
    return this.updateSenhaForm.valid;
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}
